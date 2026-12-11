<?php

namespace Database\Factories;

use App\Models\Order;
use App\OrderStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $total = fake()->numberBetween(50, 3000) * 1000;

        return [
            'order_number' => 'ORD-'.now()->format('Ymd').'-'.fake()->unique()->numerify('####'),
            'customer_name' => fake()->name(),
            'customer_phone' => fake()->numerify('08##########'),
            'customer_email' => fake()->safeEmail(),
            'shipping_address' => fake()->address(),
            'payment_method' => 'cod',
            'subtotal' => $total,
            'total' => $total,
            'status' => OrderStatus::Pending,
        ];
    }
}
