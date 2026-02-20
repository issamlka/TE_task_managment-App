<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        // 1. validate the incoming data
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ]);

        // 2. create the user
        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            'role'     => 'user', // default role
        ]);

        // 3. create a token for the user
        $token = $user->createToken('auth_token')->plainTextToken;

        // 4. return the user and token
        return response()->json([
            'user'  => $user,
            'token' => $token,
        ], 201);
    }

    // 👇 new method
    public function login(Request $request)
    {
        // 1. validate the incoming data
        $request->validate([
            'email'    => 'required|string|email',
            'password' => 'required|string',
        ]);

        // 2. find the user by email
        $user = User::where('email', $request->email)->first();

        // 3. check if user exists and password is correct
        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        // 4. delete old tokens (optional but good practice)
        $user->tokens()->delete();

        // 5. create a new token
        $token = $user->createToken('auth_token')->plainTextToken;

        // 6. return the user and token
        return response()->json([
            'user'  => $user,
            'token' => $token,
        ]);
    }

    // 👇 add this method after login
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json([
            'message' => 'Logged out successfully.'
        ]);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function users()
    {
        return response()->json(User::all());
    }
}
