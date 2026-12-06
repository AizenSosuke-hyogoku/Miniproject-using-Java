# Real-Time Chat Application Using Java

Mini project based on the synopsis: a real-time web chat application using Java, Spring Boot, WebSocket/STOMP, Spring Security, JPA/Hibernate, and a database-backed message history.

## Features

- User registration and login
- Password hashing with BCrypt
- Real-time room chat with WebSocket, SockJS, and STOMP
- Chat history stored with JPA/Hibernate
- Browser UI served from Spring Boot
- H2 database for easy local demos
- H2 console available for checking tables and messages

## Requirements

- Java 21
- Maven 3.9 or newer

This machine currently has Java installed, but Maven was not available when the project was created.

## Run

From this folder:

```bash
mvn spring-boot:run
```

Open:

```text
http://localhost:8080
```

Create two accounts in two browser windows or two different browsers, join the same room, and send messages.

## Database

The default database is H2, stored at:

```text
./data/chatdb
```

H2 console:

```text
http://localhost:8080/h2-console
```

Use these values:

```text
JDBC URL: jdbc:h2:file:./data/chatdb
User Name: sa
Password:
```

## Project Structure

```text
src/main/java/com/mpj/chat
  config        Spring Security and WebSocket configuration
  controller    REST and STOMP controllers
  dto           Request and response records
  model         JPA entities
  repository    Spring Data JPA repositories
  service       UserDetailsService implementation

src/main/resources/static
  index.html    Browser UI
  styles.css    App styling
  app.js        Login, room, history, and WebSocket logic
```

## Optional MySQL Setup

To use MySQL instead of H2, add the MySQL driver dependency to `pom.xml`:

```xml
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>
```

Then update `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/chatdb
spring.datasource.username=root
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
```

### MPJ SEM 6 Final Project
*Team*-
* Harsh Kapile
* Sairaj Harpale