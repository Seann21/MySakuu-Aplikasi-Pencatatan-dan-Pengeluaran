package id.mysakuu;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
@RestController
@RequestMapping(value="/api", headers="X-MySakuu=1")
public class MySakuu {
    public static void main(String[] args) {
        SpringApplication.run(MySakuu.class, args);
    }

    private final JdbcTemplate db;
    private final SecretKey key;
    private final boolean secure;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder(12);

    MySakuu(JdbcTemplate db, @Value("${app.secret}") String secret, @Value("${app.secure}") boolean secure) {
        this.db = db;
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.secure = secure;
    }

    record Credentials(@Size(max=60) String name, @NotBlank @Email @Size(max=180) String email,
                       @NotBlank @Size(min=8,max=72) String password) {}
    record Category(@NotBlank @Size(max=45) String name, @NotBlank @Size(max=24) String icon,
                    @PositiveOrZero @Max(9999999999999L) long budget) {}
    record Entry(@Positive long category, @Positive @Max(9999999999999L) long amount,
                 @NotNull @Pattern(regexp="income|expense") String kind,
                 @NotNull @PastOrPresent LocalDate booked, @NotNull @Size(max=200) String note) {}

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Map<String,String> conflict() {
        return Map.of("message","Email atau nama kategori sudah digunakan, atau kategori masih memiliki transaksi.");
    }

    private void cookie(HttpServletResponse response, String token, int seconds) {
        response.addHeader("Set-Cookie", ResponseCookie.from("sakuu", token)
            .path("/api").httpOnly(true).secure(secure).sameSite("Strict").maxAge(seconds).build().toString());
    }

    private ResponseStatusException unauthorized() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }

    private long owner(String token) {
        try {
            var claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            long id = Long.parseLong(claims.getSubject());
            if (db.queryForObject("select count(*) from accounts where id=? and revision=?", Integer.class,
                    id, claims.get("rev", Integer.class)) != 1) throw unauthorized();
            return id;
        } catch (JwtException | IllegalArgumentException ex) {
            throw unauthorized();
        }
    }

    @PostMapping("/register")
    @Transactional
    void register(@Valid @RequestBody Credentials data, HttpServletResponse response) {
        if (data.name == null || data.name.isBlank() || data.password.getBytes(StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        db.update("insert into accounts(name,email,hash) values(?,?,?)", data.name.strip(),
                data.email.toLowerCase(Locale.ROOT), passwords.encode(data.password));
        login(data,response);
    }

    @PostMapping("/login")
    void login(@Valid @RequestBody Credentials data, HttpServletResponse response) {
        var rows = db.queryForList("select id,hash,revision from accounts where email=?", data.email.toLowerCase(Locale.ROOT));
        if (rows.isEmpty() || data.password.getBytes(StandardCharsets.UTF_8).length>72 ||
                !passwords.matches(data.password,(String) rows.get(0).get("hash"))) throw unauthorized();
        var account = rows.get(0);
        String token = Jwts.builder().subject(account.get("id").toString()).claim("rev",account.get("revision"))
            .expiration(Date.from(Instant.now().plusSeconds(28800))).signWith(key).compact();
        cookie(response,token,28800);
    }

    @PostMapping("/logout")
    void logout(@CookieValue(defaultValue="") String sakuu, HttpServletResponse response) {
        cookie(response,"",0);
        db.update("update accounts set revision=revision+1 where id=?",owner(sakuu));
    }

    @GetMapping("/data")
    @Transactional(readOnly=true)
    Map<String,Object> data(@CookieValue(defaultValue="") String sakuu, HttpServletResponse response) {
        long user = owner(sakuu);
        response.setHeader("Cache-Control","no-store");
        return Map.of("user",db.queryForMap("select name,email from accounts where id=?",user),
            "categories",db.queryForList("select id,name,icon,budget from categories where owner_id=? order by id",user),
            "entries",db.queryForList("select id,category,amount,kind,booked,note from entries where owner_id=? order by booked desc,id desc",user),
            "report",db.queryForList("""
                select year(booked) as yr, month(booked) as mo, kind, sum(amount) as total
                from entries where owner_id=? group by year(booked), month(booked), kind
                """,user));
    }

    private void check(int affected) {
        if (affected==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }

    @PostMapping("/categories")
    void addCategory(@CookieValue(defaultValue="") String sakuu,@Valid @RequestBody Category c) {
        db.update("insert into categories(owner_id,name,icon,budget) values(?,?,?,?)",owner(sakuu),c.name.strip(),c.icon,c.budget);
    }

    @PutMapping("/categories/{id}")
    void editCategory(@CookieValue(defaultValue="") String sakuu,@PathVariable long id,@Valid @RequestBody Category c) {
        check(db.update("update categories set name=?,icon=?,budget=? where owner_id=? and id=?",
            c.name.strip(),c.icon,c.budget,owner(sakuu),id));
    }

    @DeleteMapping("/categories/{id}")
    void removeCategory(@CookieValue(defaultValue="") String sakuu,@PathVariable long id) {
        check(db.update("delete from categories where owner_id=? and id=?",owner(sakuu),id));
    }

    @PostMapping("/entries")
    void addEntry(@CookieValue(defaultValue="") String sakuu,@Valid @RequestBody Entry e) {
        long user=owner(sakuu);
        verifyCategory(user,e.category);
        db.update("insert into entries(owner_id,category,amount,kind,booked,note) values(?,?,?,?,?,?)",
            user,e.category,e.amount,e.kind,e.booked,e.note.strip());
    }

    private void verifyCategory(long user,long category) {
        check(db.queryForObject("select count(*) from categories where owner_id=? and id=?",Integer.class,user,category));
    }

    @PutMapping("/entries/{id}")
    void editEntry(@CookieValue(defaultValue="") String sakuu,@PathVariable long id,@Valid @RequestBody Entry e) {
        long user=owner(sakuu);
        verifyCategory(user,e.category);
        check(db.update("update entries set category=?,amount=?,kind=?,booked=?,note=? where owner_id=? and id=?",
            e.category,e.amount,e.kind,e.booked,e.note.strip(),user,id));
    }

    @DeleteMapping("/entries/{id}")
    void removeEntry(@CookieValue(defaultValue="") String sakuu,@PathVariable long id) {
        check(db.update("delete from entries where owner_id=? and id=?",owner(sakuu),id));
    }
}
