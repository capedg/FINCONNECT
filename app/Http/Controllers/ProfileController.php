<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'emailVerified' => $request->user()->hasVerifiedEmail(),
            'memberSince' => $request->user()->created_at?->toDateString(),
            'deleteBlockedReason' => $this->ownDeletionBlockedReason($request->user()),
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->fill($request->validated());

        $emailChanged = $user->isDirty('email');
        if ($emailChanged) {
            $user->email_verified_at = null;
        }

        $user->save();

        // Sin este envío el usuario quedaría bloqueado en la pantalla de verificación sin enlace
        if ($emailChanged && $user instanceof MustVerifyEmail) {
            $user->sendEmailVerificationNotification();
        }

        return Redirect::route('profile.edit');
    }

    /** El motivo de User::removalBlockedReason() dicho en primera persona. */
    private function ownDeletionBlockedReason($user): ?string
    {
        $reason = $user->removalBlockedReason();

        return $reason ? str_replace(['Es el único', 'su organización'], ['Eres el único', 'tu organización'], $reason) : null;
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        if ($reason = $this->ownDeletionBlockedReason($user)) {
            return back()->withErrors(['account' => $reason]);
        }

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
