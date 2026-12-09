<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
use App\Models\Province;
use App\Models\District;
use App\Models\Commune;
use App\Models\Village;

class User extends Authenticatable implements \Illuminate\Contracts\Translation\HasLocalePreference
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name', 
        'email',
        'phone',
        'password',
        'first_name',
        'last_name',
        'dob',
        'address',
        'profile',
        'status',
        'locale',
        'provider',
        'provider_id',
        'avatar',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'dob' => 'date',
            'status' => 'boolean',
        ];
    }

    // Relationships
    public function province()
    {
        return $this->belongsTo(Province::class);
    }

    public function district()
    {
        return $this->belongsTo(District::class);
    }

    public function communes()
    {
        return $this->belongsToMany(Commune::class, 'user_communes');
    }

    public function villages()
    {
        return $this->belongsToMany(Village::class, 'user_villages');
    }

    /** Devices (phone/computer browsers) this user turned alerts on for. */
    public function pushSubscriptions(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(PushSubscription::class);
    }

    /** Language for emails and push text (last language picked on the site). */
    public function preferredLocale(): ?string
    {
        return $this->locale;
    }
}
