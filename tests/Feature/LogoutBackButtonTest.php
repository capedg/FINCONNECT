<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LogoutBackButtonTest extends TestCase
{
    use RefreshDatabase;

    public function test_back_button_cannot_show_private_pages_after_logout(): void
    {
        $user = User::factory()->create(['rol' => 'client']);
        $version = app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request());
        $inertia = ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) $version];

        $private = $this->actingAs($user)->get('/dashboard', $inertia);
        $this->assertStringContainsString('no-store', $private->headers->get('Cache-Control'));

        $page = $this->actingAs($user)->get('/cliente/mis-citas', $inertia);
        $this->assertTrue($page->json('encryptHistory'), 'el historial de páginas privadas debe ir cifrado');
        $this->assertStringContainsString('no-store', $page->headers->get('Cache-Control'));

        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();

        $home = $this->get('/', $inertia);
        $this->assertTrue($home->json('clearHistory'), 'tras el logout se debe borrar el historial');

        $this->get('/cliente/mis-citas', $inertia)->assertRedirect('/login');
    }
}
