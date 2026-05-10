<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class NotesController extends Controller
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

    private function authenticate(Request $request)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return null;
        }

        return User::where('remember_token', $token)->first();
    }

    public function index(Request $request)
    {
        $user = $this->authenticate($request);

        if (!$user) {
            return $this->corsJson([
                'message' => 'Unauthorized',
            ], 401);
        }

        $notes = $user->notes()->get(['id', 'title', 'content', 'priority']);

        return $this->corsJson(['notes' => $notes]);
    }

    public function store(Request $request)
    {
        $user = $this->authenticate($request);

        if (!$user) {
            return $this->corsJson([
                'message' => 'Unauthorized',
            ], 401);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'priority' => 'nullable|in:low,medium,high',
        ]);

        $note = $user->notes()->create($validated);

        return $this->corsJson([
            'note' => $note,
            'message' => 'Note created successfully',
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $user = $this->authenticate($request);

        if (!$user) {
            return $this->corsJson([
                'message' => 'Unauthorized',
            ], 401);
        }

        $note = $user->notes()->find($id);

        if (!$note) {
            return $this->corsJson([
                'message' => 'Note not found',
            ], 404);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'priority' => 'nullable|in:low,medium,high',
        ]);

        $note->update($validated);

        return $this->corsJson([
            'note' => $note,
            'message' => 'Note updated successfully',
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $user = $this->authenticate($request);

        if (!$user) {
            return $this->corsJson([
                'message' => 'Unauthorized',
            ], 401);
        }

        $note = $user->notes()->find($id);

        if (!$note) {
            return $this->corsJson([
                'message' => 'Note not found',
            ], 404);
        }

        $note->delete();

        return $this->corsJson([
            'message' => 'Note deleted successfully',
        ]);
    }
}
