<?php
class Database {
    private $host = "localhost", $db = "jokerapi", $user = "root", $pass = "", $conn = null;
    public function getConnection() {
        if ($this->conn) return $this->conn;
        try {
            $this->conn = new PDO("mysql:host={$this->host};dbname={$this->db};charset=utf8mb4", $this->user, $this->pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Erro de conexão: " . $e->getMessage()]);
            exit();
        }
        return $this->conn;
    }
}
