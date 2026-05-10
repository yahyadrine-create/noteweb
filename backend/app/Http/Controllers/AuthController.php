<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    private function corsHeaders(): array
    {
        return [
            'Access-Control-Allow-Origin' => '*',
            'Access-Control-Allow-Methods' => 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers' => 'Content-Type, Authorization, X-Requested-With',
        ];
    }

    private function corsJson(array $data, int $status = 200)
    {
        return response()->json($data, $status)->withHeaders($this->corsHeaders());
    }

    private function makeToken(): string
    {
        return bin2hex(random_bytes(40));
    }

    private function authenticate(Request $request)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return null;
        }

        return User::where('remember_token', $token)->first();
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'remember_token' => $this->makeToken(),
        ]);

        return $this->corsJson([
            'token' => $user->remember_token,
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return $this->corsJson([
                'message' => 'Invalid credentials',
            ], 401);
        }

        $user->remember_token = $this->makeToken();
        $user->save();

        return $this->corsJson([
            'token' => $user->remember_token,
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
        ]);
    }

    public function user(Request $request)
    {
        $user = $this->authenticate($request);

        if (!$user) {
            return $this->corsJson([
                'message' => 'Unauthorized',
            ], 401);
        }

        return $this->corsJson([
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
        ]);
    }
}
