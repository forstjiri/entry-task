<?php

declare(strict_types=1);

namespace App\Service;

use InvalidArgumentException;
use OverflowException;

final readonly class TodoKeyGenerator
{
    private int $digits;

    public function __construct(private string $prefix, string $digits)
    {
        $digitCount = (int) $digits;
        if (
            !preg_match('/\A[A-Za-z]+\z/', $prefix)
            || !preg_match('/\A\d+\z/', $digits)
            || $digitCount < 1
            || $digitCount > 18
        ) {
            throw new InvalidArgumentException('TASK_PREFIX must contain letters only and TASK_DIGITS must be 1–18.');
        }

        $this->digits = $digitCount;
    }

    public function nextNumber(int $lastNumber): int
    {
        $maxNumber = (int) str_repeat('9', $this->digits);
        if ($lastNumber >= $maxNumber) {
            throw new OverflowException('The next task number does not fit in TASK_DIGITS.');
        }

        return $lastNumber + 1;
    }

    public function format(int $number): string
    {
        return $this->prefix . str_pad((string) $number, $this->digits, '0', STR_PAD_LEFT);
    }
}
