<?php
class FavoriteJoke {
    private $conn, $table = "piadas_favoritas";
    public function __construct($db) { $this->conn = $db; }
    public function add($uid, $jid, $tipo, $setup, $delivery, $piada, $cat, $com = '') {
        $tipo = strip_tags(trim($tipo)); $cat = strip_tags(trim($cat)); $com = strip_tags(trim($com));
        $setup = $setup ? strip_tags(trim($setup)) : null;
        $delivery = $delivery ? strip_tags(trim($delivery)) : null;
        $piada = $piada ? strip_tags(trim($piada)) : null;
        $stmt = $this->conn->prepare("SELECT id FROM {$this->table} WHERE usuario_id = :u AND joke_id = :j LIMIT 1");
        $stmt->execute([":u" => $uid, ":j" => $jid]);
        if ($stmt->fetch()) throw new Exception("Esta piada já está na sua lista de favoritas.");
        $stmt = $this->conn->prepare("INSERT INTO {$this->table} (usuario_id, joke_id, tipo, setup, delivery, piada, categoria, comentario) VALUES (:u, :j, :t, :s, :d, :p, :c, :co)");
        if ($stmt->execute([":u" => $uid, ":j" => $jid, ":t" => $tipo, ":s" => $setup, ":d" => $delivery, ":p" => $piada, ":c" => $cat, ":co" => $com])) {
            return ["id" => $this->conn->lastInsertId(), "usuario_id" => $uid, "joke_id" => $jid, "tipo" => $tipo, "setup" => $setup, "delivery" => $delivery, "piada" => $piada, "categoria" => $cat, "comentario" => $com];
        }
        return false;
    }
    public function readAll($uid) {
        $stmt = $this->conn->prepare("SELECT id, joke_id, tipo, setup, delivery, piada, categoria, comentario, criado_em FROM {$this->table} WHERE usuario_id = :u ORDER BY criado_em DESC");
        $stmt->execute([":u" => $uid]);
        return $stmt->fetchAll();
    }
    public function updateComment($id, $uid, $com) {
        $stmt = $this->conn->prepare("UPDATE {$this->table} SET comentario = :co WHERE id = :id AND usuario_id = :u");
        return $stmt->execute([":id" => $id, ":u" => $uid, ":co" => strip_tags(trim($com))]) ? ["id" => $id, "comentario" => $com] : false;
    }
    public function remove($id, $uid) {
        $stmt = $this->conn->prepare("DELETE FROM {$this->table} WHERE id = :id AND usuario_id = :u");
        return $stmt->execute([":id" => $id, ":u" => $uid]) && $stmt->rowCount() > 0;
    }
}
