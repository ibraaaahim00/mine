<?php

namespace Database\Seeders;

use App\Models\AvailabilitySlot;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Specialty;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $specialties = [
            ['name' => 'طب عام', 'description' => 'الرعاية الصحية الأولية والفحوصات العامة'],
            ['name' => 'طب الأطفال', 'description' => 'رعاية صحة الأطفال والمراهقين'],
            ['name' => 'طب القلب', 'description' => 'تشخيص وعلاج أمراض القلب والأوعية الدموية'],
            ['name' => 'طب العيون', 'description' => 'فحص وعلاج مشاكل البصر والعيون'],
            ['name' => 'طب الأسنان', 'description' => 'العناية بصحة الفم والأسنان'],
            ['name' => 'طب الجلدية', 'description' => 'علاج الأمراض الجلدية والتجميل'],
        ];

        foreach ($specialties as $specialty) {
            Specialty::create($specialty);
        }

        User::create([
            'name' => 'مدير النظام',
            'email' => 'admin@clinic.com',
            'password' => Hash::make('admin123'),
            'phone' => '0500000000',
            'role' => 'admin',
        ]);

        $doctorUser = User::create([
            'name' => 'د. أحمد محمد العلي',
            'email' => 'ahmed.ali@clinic.com',
            'password' => Hash::make('doctor123'),
            'phone' => '0501234567',
            'role' => 'doctor',
        ]);

        $doctor = Doctor::create([
            'user_id' => $doctorUser->id,
            'specialty_id' => 1,
            'bio' => 'طبيب عام متخصص في الطب الباطني مع خبرة تزيد عن 15 سنة.',
            'experience' => 15,
            'consultation_fee' => 150,
            'rating' => 4.8,
            'total_reviews' => 234,
            'available_days' => ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'],
            'working_start' => '09:00',
            'working_end' => '17:00',
        ]);

        $patientUser = User::create([
            'name' => 'سلمان أحمد الحربي',
            'email' => 'salman@email.com',
            'password' => Hash::make('patient123'),
            'phone' => '0551234567',
            'role' => 'patient',
        ]);

        Patient::create([
            'user_id' => $patientUser->id,
            'date_of_birth' => '1985-03-15',
            'gender' => 'male',
            'address' => 'الرياض - حي النرجس',
        ]);

        $this->createAvailabilitySlots($doctor);
    }

    private function createAvailabilitySlots(Doctor $doctor): void
    {
        $days = [
            'sunday',
            'monday',
            'tuesday',
            'wednesday',
            'thursday',
            'friday',
            'saturday',
        ];

        $today = Carbon::today();

        for ($dayOffset = 0; $dayOffset < 14; $dayOffset++) {
            $date = $today->copy()->addDays($dayOffset);
            $dayName = $days[$date->dayOfWeek];

            if (! in_array($dayName, $doctor->available_days ?? [])) {
                continue;
            }

            for ($hour = 9; $hour < 17; $hour++) {
                AvailabilitySlot::create([
                    'doctor_id' => $doctor->id,
                    'date' => $date->toDateString(),
                    'start_time' => str_pad($hour, 2, '0', STR_PAD_LEFT) . ':00',
                    'end_time' => str_pad($hour + 1, 2, '0', STR_PAD_LEFT) . ':00',
                    'is_booked' => false,
                ]);
            }
        }
    }
}
