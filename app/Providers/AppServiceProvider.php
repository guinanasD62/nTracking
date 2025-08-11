<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\URL;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        if ($this->app->isLocal()) {
            $this->app->register(\Barryvdh\LaravelIdeHelper\IdeHelperServiceProvider::class);
        }
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        date_default_timezone_set('Asia/Manila');

         ResetPassword::createUrlUsing(function ($notifiable, $token) {
            $tenantId = request()->header('X-Tenant-ID');
            $tenantParam = $tenantId ? '&tenant_id=' . urlencode($tenantId) : '';

            $broker = method_exists($notifiable, 'getPasswordBroker')
                ? $notifiable->getPasswordBroker()
                : 'users'; // fallback

            // Customize URL per broker/user type
            switch ($broker) {
                case 'users':
                    $url = 'https://10.0.0.198/reset-password?userType=admin&token=' . $token
                        . '&email=' . urlencode($notifiable->getEmailForPasswordReset())
                        . $tenantParam;
                    break;

                case 'employees':
                default:
                    $url = 'https://10.0.0.198/reset-password?userType=user&token=' . $token
                        . '&email=' . urlencode($notifiable->getEmailForPasswordReset())
                        . $tenantParam;
                    break;
            }

            return $url;
        });
    }
}
