<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class CommunityController extends Controller
{
    public function show($community)
    {
        $path = public_path("data/communities.json");
        if (!File::exists($path)) {
            return response()->json(['error' => 'File not found'], 404);
        }

        $data = json_decode(File::get($path), true);

        if (!isset($data[$community])) {
            return response()->json(['error' => 'Community not found'], 404);
        }

        return response()->json($data[$community]);
    }
}
