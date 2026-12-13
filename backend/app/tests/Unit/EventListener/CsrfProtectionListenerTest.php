<?php

declare(strict_types=1);

namespace App\Tests\Unit\EventListener;

use App\EventListener\CsrfProtectionListener;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\HttpKernelInterface;

final class CsrfProtectionListenerTest extends TestCase
{
    private const string ORIGIN = 'http://localhost:5173';

    #[DataProvider('writeHeaders')]
    public function testChecksWriteHeaders(array $headers, bool $allowed): void
    {
        if (!$allowed) {
            $this->expectException(AccessDeniedHttpException::class);
        }

        $this->check('POST', '/api/auth/login', $headers);
    }

    public static function writeHeaders(): iterable
    {
        $origin = ['Origin' => self::ORIGIN];
        yield 'same-origin browser' => [$origin + ['Sec-Fetch-Site' => 'same-origin'], true];
        yield 'no Fetch Metadata' => [$origin, true];
        yield 'same-site is not same-origin' => [$origin + ['Sec-Fetch-Site' => 'same-site'], false];
        yield 'cross-site' => [$origin + ['Sec-Fetch-Site' => 'cross-site'], false];
        yield 'none' => [$origin + ['Sec-Fetch-Site' => 'none'], false];
        yield 'missing Origin' => [['Sec-Fetch-Site' => 'same-origin'], false];
        yield 'opaque Origin' => [['Origin' => 'null'], false];
        yield 'different scheme' => [['Origin' => 'https://localhost:5173'], false];
        yield 'different port' => [['Origin' => 'http://localhost:8080'], false];
        yield 'different host' => [['Origin' => 'http://other.example:5173'], false];
        yield 'duplicate Origin' => [['Origin' => [self::ORIGIN, 'http://other.example:5173']], false];
    }

    public function testReadsAndNonApiRequestsNeedNoOrigin(): void
    {
        $this->check('GET', '/api/todos');
        $this->check('OPTIONS', '/api/todos');
        $this->check('POST', '/_profiler/anything');
    }

    private function check(string $method, string $path, array $headers = []): void
    {
        $request = Request::create(self::ORIGIN.$path, $method);
        $request->headers->add($headers);
        $kernel = $this->createStub(HttpKernelInterface::class);
        $event = new RequestEvent($kernel, $request, HttpKernelInterface::MAIN_REQUEST);

        new CsrfProtectionListener()->onKernelRequest($event);
        $this->assertNull($event->getResponse());
    }
}
