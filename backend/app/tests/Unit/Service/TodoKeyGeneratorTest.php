<?php

declare(strict_types=1);

namespace App\Tests\Unit\Service;

use App\Service\TodoKeyGenerator;
use InvalidArgumentException;
use OverflowException;
use PHPUnit\Framework\TestCase;

final class TodoKeyGeneratorTest extends TestCase
{
    public function testFormatsKeyWithPrefixAndZeroPadding(): void
    {
        $generator = new TodoKeyGenerator('ABC', '4');

        self::assertSame('ABC0042', $generator->format(42));
    }

    public function testFailsWhenNextNumberDoesNotFit(): void
    {
        $generator = new TodoKeyGenerator('ZEN', '2');

        $this->expectException(OverflowException::class);
        $generator->nextNumber(99);
    }

    public function testRejectsPrefixWithNonLetters(): void
    {
        $this->expectException(InvalidArgumentException::class);

        new TodoKeyGenerator('ZE1', '5');
    }
}
