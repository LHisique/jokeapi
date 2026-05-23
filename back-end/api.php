<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

try {
    $conn = new PDO("mysql:host=localhost;dbname=jokeapi_db;charset=utf8mb4", "root", "");
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Erro no banco de dados."]);
    exit();
}

$action = $_GET['action'] ?? '';
$in = json_decode(file_get_contents("php://input"), true) ?? [];
$uid = intval($_GET['usuario_id'] ?? $in['usuario_id'] ?? 0);

// 3. Roteamento Simples e Direto
try {
    switch ($action) {
        case 'status':
            echo json_encode(["status" => "ok", "message" => "API funcionando de forma linear!"]);
            break;

        // --- ROTINAS DE USUÁRIO ---
        case 'register':
            if (empty($in['nome']) || empty($in['email']) || empty($in['senha'])) throw new Exception("Dados incompletos.");
            $stmt = $conn->prepare("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)");
            $stmt->execute([strip_tags($in['nome']), strip_tags($in['email']), password_hash($in['senha'], PASSWORD_DEFAULT)]);
            echo json_encode(["status" => "success", "data" => ["id" => $conn->lastInsertId(), "nome" => $in['nome'], "email" => $in['email']]]);
            break;

        case 'login':
            if (empty($in['email']) || empty($in['senha'])) throw new Exception("Credenciais incompletas.");
            $stmt = $conn->prepare("SELECT id, nome, email, senha FROM usuarios WHERE email = ? LIMIT 1");
            $stmt->execute([strip_tags($in['email'])]);
            $user = $stmt->fetch();
            
            if ($user && password_verify($in['senha'], $user['senha'])) {
                echo json_encode(["status" => "success", "data" => ["id" => $user['id'], "nome" => $user['nome'], "email" => $user['email']]]);
            } else {
                throw new Exception("Credenciais incorretas.");
            }
            break;

        // PIADAS CUSTOMIZADAS
        case 'list_custom_jokes':
            if (!$uid) throw new Exception("Usuário não identificado.");
            $stmt = $conn->prepare("SELECT id, titulo, texto, categoria, criado_em FROM piadas_customizadas WHERE usuario_id = ? ORDER BY criado_em DESC");
            $stmt->execute([$uid]);
            echo json_encode(["status" => "success", "data" => $stmt->fetchAll()]);
            break;

        case 'create_custom_joke':
            if (!$uid || empty($in['titulo']) || empty($in['texto'])) throw new Exception("Dados incompletos.");
            $stmt = $conn->prepare("INSERT INTO piadas_customizadas (usuario_id, titulo, texto, categoria) VALUES (?, ?, ?, ?)");
            $stmt->execute([$uid, strip_tags($in['titulo']), strip_tags($in['texto']), strip_tags($in['categoria'] ?? 'Geral')]);
            echo json_encode(["status" => "success"]);
            break;

        case 'update_custom_joke':
            if (!$uid || empty($in['id']) || empty($in['titulo']) || empty($in['texto'])) throw new Exception("Dados incompletos.");
            $stmt = $conn->prepare("UPDATE piadas_customizadas SET titulo = ?, texto = ?, categoria = ? WHERE id = ? AND usuario_id = ?");
            $stmt->execute([strip_tags($in['titulo']), strip_tags($in['texto']), strip_tags($in['categoria'] ?? 'Geral'), $in['id'], $uid]);
            echo json_encode(["status" => "success"]);
            break;

        case 'delete_custom_joke':
            if (!$uid || empty($_GET['id'])) throw new Exception("Dados incompletos.");
            $stmt = $conn->prepare("DELETE FROM piadas_customizadas WHERE id = ? AND usuario_id = ?");
            $stmt->execute([$_GET['id'], $uid]);
            echo json_encode(["status" => "success"]);
            break;

        default:
            http_response_code(404);
            echo json_encode(["status" => "error", "message" => "Ação inválida."]);
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
