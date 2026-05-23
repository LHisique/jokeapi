<?php
header("Content-Type: text/plain; charset=UTF-8");

echo "=== INICIANDO TESTE DO NOVO BACK-END MINIMALISTA ===\n\n";

$baseUrl = "http://localhost/jokeapi/back-end/api.php";
$testEmail = "tester_" . uniqid() . "@example.com";
$testPassword = "password123";
$testName = "Teste Linear";
$userId = null;
$customJokeId = null;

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
echo "[1/7] Testando Status da API...\n";
$res = makeRequest($baseUrl . "?action=status");
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'ok') {
    echo "🟢 OK: API ativa!\n\n";
} else {
    echo "🔴 ERRO no Status: " . $res['raw'] . "\n";
    exit(1);
}

// 2. Registrar Usuário
echo "[2/7] Testando Registro de Usuário...\n";
$regData = [
    'nome' => $testName,
    'email' => $testEmail,
    'senha' => $testPassword
];
$res = makeRequest($baseUrl . "?action=register", 'POST', $regData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Usuário registrado!\n\n";
} else {
    echo "🔴 ERRO no Registro: " . $res['raw'] . "\n";
    exit(1);
}

// 3. Fazer Login
echo "[3/7] Testando Login...\n";
$loginData = [
    'email' => $testEmail,
    'senha' => $testPassword
];
$res = makeRequest($baseUrl . "?action=login", 'POST', $loginData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    $userId = $res['data']['data']['id'];
    echo "🟢 OK: Login efetuado! ID: " . $userId . "\n\n";
} else {
    echo "🔴 ERRO no Login: " . $res['raw'] . "\n";
    exit(1);
}

// 4. Criar Piada Customizada
echo "[4/7] Testando Criação de Piada...\n";
$jokeData = [
    'usuario_id' => $userId,
    'titulo' => 'Teste',
    'texto' => 'O código ficou tão enxuto que desapareceu.',
    'categoria' => 'Programação'
];
$res = makeRequest($baseUrl . "?action=create_custom_joke", 'POST', $jokeData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Piada criada!\n\n";
} else {
    echo "🔴 ERRO na Criação: " . $res['raw'] . "\n";
    exit(1);
}

// 5. Listar Piadas
echo "[5/7] Testando Listagem...\n";
$res = makeRequest($baseUrl . "?action=list_custom_jokes&usuario_id=" . $userId);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    $customJokeId = $res['data']['data'][0]['id'];
    echo "🟢 OK: Piada listada! ID: " . $customJokeId . "\n\n";
} else {
    echo "🔴 ERRO na Listagem: " . $res['raw'] . "\n";
    exit(1);
}

// 6. Atualizar Piada
echo "[6/7] Testando Atualização...\n";
$updateData = [
    'id' => $customJokeId,
    'usuario_id' => $userId,
    'titulo' => 'Teste Update',
    'texto' => 'Foi atualizado com sucesso.',
    'categoria' => 'Programação'
];
$res = makeRequest($baseUrl . "?action=update_custom_joke", 'PUT', $updateData);
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Piada atualizada!\n\n";
} else {
    echo "🔴 ERRO na Atualização: " . $res['raw'] . "\n";
    exit(1);
}

// 7. Deletar Piada
echo "[7/7] Testando Exclusão...\n";
$res = makeRequest($baseUrl . "?action=delete_custom_joke&id=" . $customJokeId . "&usuario_id=" . $userId, 'DELETE');
if ($res['code'] === 200 && isset($res['data']['status']) && $res['data']['status'] === 'success') {
    echo "🟢 OK: Piada excluída!\n\n";
} else {
    echo "🔴 ERRO na Exclusão: " . $res['raw'] . "\n";
    exit(1);
}

echo "=== 🎉 TESTE COMPLETO CONCLUÍDO COM SUCESSO! ===\n";
