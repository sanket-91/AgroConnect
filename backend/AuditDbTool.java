import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

public class AuditDbTool {
    private static final String URL = "jdbc:postgresql://localhost:5432/agroseva_connect";
    private static final String USER = "postgres";
    private static final String PASSWORD = "123";

    public static void main(String[] args) throws Exception {
        if (args.length == 0) {
            System.out.println("Usage:");
            System.out.println("  list-users");
            System.out.println("  set-reset-token <email> <hashedTokenHex> <expiryIso>");
            System.out.println("  query <sql>");
            System.out.println("  exec-file <path-to-sql-file>");
            return;
        }

        Class.forName("org.postgresql.Driver");

        try (Connection conn = DriverManager.getConnection(URL, USER, PASSWORD)) {
            String command = args[0].toLowerCase(Locale.ROOT);
            switch (command) {
                case "list-users" -> listUsers(conn);
                case "set-reset-token" -> {
                    if (args.length < 4) {
                        throw new IllegalArgumentException("set-reset-token requires <email> <hashedTokenHex> <expiryIso>");
                    }
                    setResetToken(conn, args[1], args[2], args[3]);
                }
                case "query" -> {
                    if (args.length < 2) {
                        throw new IllegalArgumentException("query requires SQL text");
                    }
                    StringBuilder sql = new StringBuilder();
                    for (int i = 1; i < args.length; i++) {
                        if (i > 1) {
                            sql.append(' ');
                        }
                        sql.append(args[i]);
                    }
                    runQuery(conn, sql.toString());
                }
                case "exec-file" -> {
                    if (args.length < 2) {
                        throw new IllegalArgumentException("exec-file requires <path-to-sql-file>");
                    }
                    executeSqlFile(conn, args[1]);
                }
                default -> throw new IllegalArgumentException("Unknown command: " + args[0]);
            }
        }
    }

    private static void listUsers(Connection conn) throws Exception {
        String sql = "SELECT id, email, role FROM users ORDER BY id";
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                System.out.println(rs.getLong("id") + "|" + rs.getString("email") + "|" + rs.getString("role"));
            }
        }
    }

    private static void setResetToken(Connection conn, String email, String hashedTokenHex, String expiryIso) throws Exception {
        LocalDateTime expiry = LocalDateTime.parse(expiryIso, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        String sql = "UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE lower(email) = lower(?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, hashedTokenHex);
            ps.setObject(2, expiry);
            ps.setString(3, email);
            int updated = ps.executeUpdate();
            System.out.println("rows_updated=" + updated);
        }
    }

    private static void runQuery(Connection conn, String sql) throws Exception {
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            boolean hasResult = ps.execute();
            if (!hasResult) {
                System.out.println("updated_rows=" + ps.getUpdateCount());
                return;
            }
            try (ResultSet rs = ps.getResultSet()) {
                int columns = rs.getMetaData().getColumnCount();
                while (rs.next()) {
                    StringBuilder row = new StringBuilder();
                    for (int i = 1; i <= columns; i++) {
                        if (i > 1) {
                            row.append('|');
                        }
                        Object value = rs.getObject(i);
                        row.append(value == null ? "NULL" : value.toString());
                    }
                    System.out.println(row);
                }
            }
        }
    }

    private static void executeSqlFile(Connection conn, String path) throws Exception {
        String sqlText = Files.readString(Path.of(path));
        String[] statements = sqlText.split(";\\s*(\\r?\\n|$)");
        int executed = 0;

        try (Statement st = conn.createStatement()) {
            for (String raw : statements) {
                String sql = raw.trim();
                if (sql.isEmpty() || sql.startsWith("--")) {
                    continue;
                }
                st.execute(sql);
                executed++;
            }
        }
        System.out.println("statements_executed=" + executed);
    }
}
