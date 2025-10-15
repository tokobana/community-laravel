<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return file_get_contents(public_path('index.html'));
});

Route::get('/data/{community}', [App\Http\Controllers\CommunityController::class, 'show']);

Route::get('/userdata/{username}', function($username) {
    $path = storage_path('app/private/users.json');
    if (!file_exists($path)) {
        return response()->json(['error' => 'File not found'], 404);
    }

    $users = json_decode(file_get_contents($path), true);

    if (!isset($users[$username])) {
        return response()->json(['error' => 'User not found'], 404);
    }

    return response()->json($users[$username]);
});
