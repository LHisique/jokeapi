<?php
class User {
    private $conn, $table = "usuarios";
    public function __construct($db) { $this->conn = $db; }
    public function register($nome, $email, $senha) {
        $nome = strip_tags(trim($nome));
        $email = strip_tags(trim($email));
        $stmt = $this->conn->prepare("SELECT id FROM {$this->table} WHERE email = :e LIMIT 1");
        $stmt->execute([":e" => $email]);
        if ($stmt->fetch()) throw new Exception("Este e-mail já está cadastrado.");
        $stmt = $this->conn->prepare("INSERT INTO {$this->table} (nome, email, senha) VALUES (:n, :e, :s)");
        if ($stmt->execute([":n" => $nome, ":e" => $email, ":s" => password_hash($senha, PASSWORD_DEFAULT)])) {
            return ["id" => $this->conn->lastInsertId(), "nome" => $nome, "email" => $email];
        }
        return false;
    }
    public function login($email, $senha) {
        $email = strip_tags(trim($email));
        $stmt = $this->conn->prepare("SELECT id, nome, email, senha FROM {$this->table} WHERE email = :e LIMIT 1");
        $stmt->execute([":e" => $email]);
        if (($row = $stmt->fetch()) && password_verify($senha, $row['senha'])) {
            return ["id" => $row['id'], "nome" => $row['nome'], "email" => $row['email']];
        }
        return false;
    }
}
