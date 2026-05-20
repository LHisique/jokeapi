<?php
// Classe de Usuário (Orientação a Objetos)

class User {
    private $conn;
    private $table_name = "usuarios";

    public function __construct($db) {
        $this->conn = $db;
    }

    // Registra um novo usuário com senha criptografada
    public function register($nome, $email, $senha) {
        // Sanitizar dados
        $nome = strip_tags(trim($nome));
        $email = strip_tags(trim($email));

        // Verificar se e-mail já existe
        $query = "SELECT id FROM " . $this->table_name . " WHERE email = :email LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $email);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            throw new Exception("Este e-mail já está cadastrado.");
        }

        // Inserir registro
        $query = "INSERT INTO " . $this->table_name . " (nome, email, senha) VALUES (:nome, :email, :senha)";
        $stmt = $this->conn->prepare($query);

        // Criptografar senha usando o algoritmo padrão (BCRYPT)
        $senha_hash = password_hash($senha, PASSWORD_DEFAULT);

        $stmt->bindParam(":nome", $nome);
        $stmt->bindParam(":email", $email);
        $stmt->bindParam(":senha", $senha_hash);

        if ($stmt->execute()) {
            return [
                "id" => $this->conn->lastInsertId(),
                "nome" => $nome,
                "email" => $email
            ];
        }

        return false;
    }

    // Valida credenciais do usuário
    public function login($email, $senha) {
        $email = strip_tags(trim($email));

        $query = "SELECT id, nome, email, senha FROM " . $this->table_name . " WHERE email = :email LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $email);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $row = $stmt->fetch();
            $id = $row['id'];
            $nome = $row['nome'];
            $email_db = $row['email'];
            $senha_hash = $row['senha'];

            // Verificar se a senha informada corresponde ao hash no banco
            if (password_verify($senha, $senha_hash)) {
                return [
                    "id" => $id,
                    "nome" => $nome,
                    "email" => $email_db
                ];
            }
        }

        return false;
    }
}
