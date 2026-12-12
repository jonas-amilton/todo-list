<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_receive_auth_cookie(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Jonas Silva',
            'email' => 'jonas@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonStructure([
                'user' => ['id', 'name', 'email', 'created_at'],
            ]);

        $this->assertArrayNotHasKey('access_token', $response->json());

        $cookie = $response->getCookie('token', false);

        $this->assertNotNull($cookie);
        $this->assertNotEmpty($cookie->getValue());
        $this->assertTrue($cookie->isHttpOnly());
        $this->assertSame('lax', $cookie->getSameSite());

        $this->assertDatabaseHas('users', ['email' => 'jonas@example.com']);
    }

    public function test_user_can_login_and_access_protected_route_with_cookie(): void
    {
        User::factory()->create([
            'email' => 'jonas@example.com',
            'password' => 'password123',
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'jonas@example.com',
            'password' => 'password123',
        ]);

        $login->assertOk();

        $this->assertArrayNotHasKey('access_token', $login->json());

        $cookie = $login->getCookie('token', false);

        $this->assertNotNull($cookie);
        $this->assertTrue($cookie->isHttpOnly());

        $this->withCredentials()->withUnencryptedCookie('token', $cookie->getValue())
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'jonas@example.com');
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'jonas@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'jonas@example.com',
            'password' => 'wrong-password',
        ])->assertUnauthorized();
    }

    public function test_user_can_refresh_token_and_receive_a_new_cookie(): void
    {
        $user = User::factory()->create();
        $oldToken = JWTAuth::fromUser($user);
        JWTAuth::unsetToken();

        $refresh = $this->withCredentials()->withUnencryptedCookie('token', $oldToken)
            ->postJson('/api/v1/auth/refresh');

        $refresh->assertOk();

        $cookie = $refresh->getCookie('token', false);

        $this->assertNotNull($cookie);
        $this->assertNotSame($oldToken, $cookie->getValue());

        $this->withCredentials()->withUnencryptedCookie('token', $cookie->getValue())
            ->getJson('/api/v1/auth/me')
            ->assertOk();
    }

    public function test_user_can_logout_and_token_is_invalidated(): void
    {
        $user = User::factory()->create();
        $token = JWTAuth::fromUser($user);
        JWTAuth::unsetToken();

        $logout = $this->withCredentials()->withUnencryptedCookie('token', $token)
            ->postJson('/api/v1/auth/logout');

        $logout->assertOk();

        $cookie = $logout->getCookie('token', false);

        $this->assertNotNull($cookie);
        $this->assertTrue($cookie->isCleared());

        $this->withCredentials()->withUnencryptedCookie('token', $token)
            ->getJson('/api/v1/auth/me')
            ->assertUnauthorized();
    }

    public function test_the_application_returns_a_successful_response(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertJson([
                'status' => 'ok',
                'current_version' => 'v1',
                'base_url' => url('/api/v1'),
                'docs' => url('/docs'),
            ]);

        $this->get('/api')
            ->assertOk()
            ->assertJson([
                'status' => 'ok',
                'current_version' => 'v1',
                'base_url' => url('/api/v1'),
                'docs' => url('/docs'),
            ]);
    }
}
