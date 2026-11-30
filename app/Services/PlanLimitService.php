<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;

class PlanLimitService
{
    /**
     * Check if organization can add more users.
     */
    public function canAddUser(Organization $organization): bool
    {
        $plan = $organization->plan;
        if (!$plan) {
            return true;
        }

        $currentUsersCount = User::where('organizacion_id', $organization->id)->count();
        return $currentUsersCount < $plan->max_usuarios;
    }

    /**
     * Check if organization can add more professionals.
     */
    public function canAddProfessional(Organization $organization): bool
    {
        $plan = $organization->plan;
        if (!$plan) {
            return true;
        }

        $currentCount = Professional::where('organizacion_id', $organization->id)->count();
        return $currentCount < $plan->max_profesionales;
    }

    /**
     * Check if organization can add more services.
     */
    public function canAddService(Organization $organization): bool
    {
        $plan = $organization->plan;
        if (!$plan) {
            return true;
        }

        $currentCount = Service::where('organizacion_id', $organization->id)->count();
        return $currentCount < $plan->max_servicios;
    }

    /**
     * Check if organization can book more appointments this month.
     */
    public function canBookAppointment(Organization $organization): bool
    {
        $plan = $organization->plan;
        if (!$plan) {
            return true;
        }

        $currentMonthCount = Appointment::where('organizacion_id', $organization->id)
            ->whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->count();

        return $currentMonthCount < $plan->max_citas_mes;
    }

    /**
     * Get usage summary for an organization.
     */
    public function getUsage(Organization $organization): array
    {
        $plan = $organization->plan;

        return [
            'users' => [
                'current' => User::where('organizacion_id', $organization->id)->count(),
                'max' => $plan ? $plan->max_usuarios : 999,
            ],
            'professionals' => [
                'current' => Professional::where('organizacion_id', $organization->id)->count(),
                'max' => $plan ? $plan->max_profesionales : 999,
            ],
            'services' => [
                'current' => Service::where('organizacion_id', $organization->id)->count(),
                'max' => $plan ? $plan->max_servicios : 999,
            ],
            'appointments_this_month' => [
                'current' => Appointment::where('organizacion_id', $organization->id)
                    ->whereMonth('created_at', Carbon::now()->month)
                    ->whereYear('created_at', Carbon::now()->year)
                    ->count(),
                'max' => $plan ? $plan->max_citas_mes : 999,
            ],
            'plan_name' => $plan ? $plan->nombre : 'Sin Plan',
        ];
    }
}
