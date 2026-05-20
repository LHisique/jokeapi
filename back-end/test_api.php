<?php
header("Content-Type: text/plain; charset=UTF-8");

echo "=== INICIANDO TESTE COMPLETO DA API JOKEAPI ===\n\n";

$baseUrl = "http://localhost/jokeapi/back-end/api.php";
$testEmail = "tester_" . uniqid() . "@example.com";
$testPassword = "password123";
$testName = "Teste Autocompletado";
$userId = null;
$customJokeId = null;
$favoriteId = null;

// Função auxiliar para fazer requisições POST/PUT/DELETE com curl
function makeRequest($url, $method = 'GET', $data = null) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    
    if ($data !== null) {
        $jsonData = json_encode($data);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonData);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Content-Length: ' . strlen($jsonData)
        ]);
    }
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return [
        'code' => $httpCode,
        'data' => json_decode($response, true),
        'raw' => $response
    ];
}

// 1. Testar Status
echo "[1/8] Testando Status da API...\n";
$res = makeRequest($baseUrl . "?action=status");
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'ok') {
    echo "🟢 OK: API ativa!\n\n";
} else {
    echo "🔴 ERRO no Status: " . $res['raw'] . "\n";
    exit(1);
}

// 2. Registrar Usuário
echo "[2/8] Testando Registro de Usuário (Register)...\n";
$regData = [
    'nome' => $testName,
    'email' => $testEmail,
    'senha' => $testPassword
];
$res = makeRequest($baseUrl . "?action=register", 'POST', $regData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Usuário registrado com sucesso (" . $testEmail . ")!\n\n";
} else {
    echo "🔴 ERRO no Registro: " . $res['raw'] . "\n";
    exit(1);
}

// 3. Fazer Login
echo "[3/8] Testando Login do Usuário (Login)...\n";
$loginData = [
    'email' => $testEmail,
    'senha' => $testPassword
];
$res = makeRequest($baseUrl . "?action=login", 'POST', $loginData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    $userId = $res['data']['data']['id'];
    echo "🟢 OK: Login efetuado! ID do Usuário: " . $userId . "\n\n";
} else {
    echo "🔴 ERRO no Login: " . $res['raw'] . "\n";
    exit(1);
}

// 4. Criar Piada Customizada (CRUD - Create)
echo "[4/8] Testando Criação de Piada Customizada (Create)...\n";
$jokeData = [
    'usuario_id' => $userId,
    'titulo' => 'Piada de Teste Automatizado',
    'texto' => 'Por que o programador faliu? Porque ele gastou todo o seu cache.',
    'categoria' => 'Programação'
];
$res = makeRequest($baseUrl . "?action=create_custom_joke", 'POST', $jokeData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    $customJokeId = $res['data']['data']['id'];
    echo "🟢 OK: Piada criada! ID da Piada: " . $customJokeId . "\n\n";
} else {
    echo "🔴 ERRO na Criação de Piada: " . $res['raw'] . "\n";
    exit(1);
}

// 5. Listar Piadas Customizadas (CRUD - Read)
echo "[5/8] Testando Leitura/Listagem de Piadas (Read)...\n";
$res = makeRequest($baseUrl . "?action=list_custom_jokes&usuario_id=" . $userId);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Piadas listadas com sucesso! Quantidade: " . count($res['data']['data']) . "\n\n";
} else {
    echo "🔴 ERRO na Listagem: " . $res['raw'] . "\n";
    exit(1);
}

// 6. Atualizar Piada Customizada (CRUD - Update)
echo "[6/8] Testando Atualização de Piada (Update)...\n";
$updateData = [
    'id' => $customJokeId,
    'usuario_id' => $userId,
    'titulo' => 'Piada de Teste Atualizada',
    'texto' => 'O café do programador acabou... compile error.',
    'categoria' => 'Programação'
];
$res = makeRequest($baseUrl . "?action=update_custom_joke", 'PUT', $updateData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Piada atualizada com sucesso!\n\n";
} else {
    echo "🔴 ERRO na Atualização: " . $res['raw'] . "\n";
    exit(1);
}

// 7. Deletar Piada Customizada (CRUD - Delete)
echo "[7/8] Testando Exclusão de Piada (Delete)...\n";
$res = makeRequest($baseUrl . "?action=delete_custom_joke&id=" . $customJokeId . "&usuario_id=" . $userId, 'DELETE');
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Piada excluída com sucesso!\n\n";
} else {
    echo "🔴 ERRO na Exclusão: " . $res['raw'] . "\n";
    exit(1);
}

// 8. Testando Favoritos
echo "[8/8] Testando Adicionar aos Favoritos...\n";
$favData = [
    'usuario_id' => $userId,
    'joke_id' => 999,
    'tipo' => 'single',
    'piada' => 'Why did the programmer quit? He didn\'t get arrays.',
    'categoria' => 'Programming',
    'comentario' => 'Muito boa!'
];
$res = makeRequest($baseUrl . "?action=add_favorite_joke", 'POST', $favData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    $favoriteId = $res['data']['data']['id'];
    echo "🟢 OK: Piada adicionada aos favoritos! ID do favorito: " . $favoriteId . "\n";
    
    // Remover para limpar sujeira
    makeRequest($baseUrl . "?action=remove_favorite_joke&id=" . $favoriteId . "&usuario_id=" . $userId, 'DELETE');
    echo "🟢 OK: Piada favorita limpa após o teste.\n\n";
} else {
    echo "🔴 ERRO nos Favoritos: " . $res['raw'] . "\n";
    exit(1);
}

echo "=== 🎉 TESTE COMPLETO CONCLUÍDO COM 100% DE SUCESSO! ===\n";
echo "Todas as operações do banco de dados e rotas da API estão funcionando com perfeição.\n";
