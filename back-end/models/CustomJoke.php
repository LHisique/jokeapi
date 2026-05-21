<?php
class CustomJoke {
    private $conn, $table = "piadas_customizadas";
    public function __construct($db) { $this->conn = $db; }
    public function create($uid, $tit, $txt, $cat) {
        $tit = strip_tags(trim($tit)); $txt = strip_tags(trim($txt)); $cat = strip_tags(trim($cat));
        if (empty($tit) || empty($txt)) throw new Exception("Título e Texto são obrigatórios.");
        $stmt = $this->conn->prepare("INSERT INTO {$this->table} (usuario_id, titulo, texto, categoria) VALUES (:u, :ti, :tx, :c)");
        if ($stmt->execute([":u" => $uid, ":ti" => $tit, ":tx" => $txt, ":c" => $cat])) {
            return ["id" => $this->conn->lastInsertId(), "usuario_id" => $uid, "titulo" => $tit, "texto" => $txt, "categoria" => $cat];
        }
        return false;
    }
    public function readAll($uid) {
        $stmt = $this->conn->prepare("SELECT id, titulo, texto, categoria, criado_em FROM {$this->table} WHERE usuario_id = :u ORDER BY criado_em DESC");
        $stmt->execute([":u" => $uid]);
        return $stmt->fetchAll();
    }
    public function update($id, $uid, $tit, $txt, $cat) {
        $tit = strip_tags(trim($tit)); $txt = strip_tags(trim($txt)); $cat = strip_tags(trim($cat));
        if (empty($tit) || empty($txt)) throw new Exception("Título e Texto são obrigatórios.");
        $stmt = $this->conn->prepare("UPDATE {$this->table} SET titulo = :ti, texto = :tx, categoria = :c WHERE id = :id AND usuario_id = :u");
        if ($stmt->execute([":id" => $id, ":u" => $uid, ":ti" => $tit, ":tx" => $txt, ":c" => $cat])) {
            return ["id" => $id, "titulo" => $tit, "texto" => $txt, "categoria" => $cat];
        }
        return false;
    }
    public function delete($id, $uid) {
        $stmt = $this->conn->prepare("DELETE FROM {$this->table} WHERE id = :id AND usuario_id = :u");
        return $stmt->execute([":id" => $id, ":u" => $uid]) && $stmt->rowCount() > 0;
    }
}
