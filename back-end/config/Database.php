<?php
// Configuração da Conexão PDO com o Banco de Dados (Orientação a Objetos)

class Database {
    private $host = "localhost";
    private $db_name = "jokerapi";
    private $username = "root";
    private $password = "";
    private $conn = null;

    // Método para obter a conexão PDO
    public function getConnection() {
        if ($this->conn !== null) {
            return $this->conn;
        }

        try {
            $dsn = "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];

            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
        } catch (PDOException $exception) {
            // Em produção, não exiba detalhes do erro, mas para o trabalho acadêmico é útil
            http_response_code(500);
            echo json_encode([
                "status" => "error",
                "message" => "Erro de conexão com o banco de dados: " . $exception->getMessage()
            ]);
            exit();
        }

        return $this->conn;
    }
}
