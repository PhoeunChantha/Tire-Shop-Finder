<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/admin/dashboard')->assertRedirect('/login');
    }

    public function test_admins_can_visit_the_dashboard()
    {
        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate('admin', 'web'));

        $this->actingAs($admin)->get('/admin/dashboard')->assertOk();
    }

    public function test_non_admins_cannot_visit_the_dashboard()
    {
        $this->actingAs(User::factory()->create())
            ->get('/admin/dashboard')
            ->assertRedirect(route('home'));
    }
}
