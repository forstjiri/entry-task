<?php

declare(strict_types=1);

namespace App\EventListener;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Allows API writes only from the same origin.
 *
 * It runs before the security firewall (priority 8), which handles json_login and logout, so a
 * rejected request never authenticates, logs out or reaches a controller.
 */
final readonly class CsrfProtectionListener implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [KernelEvents::REQUEST => ['onKernelRequest', 16]];
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        $request = $event->getRequest();
        $isApiPath = $request->getPathInfo()
            |> rawurldecode(...)
            |> (fn($path) => str_starts_with($path, '/api/'));

        if (
            !$event->isMainRequest()
            || $request->isMethodSafe()
            || !$isApiPath
        ) {
            return;
        }

        // Clients without Fetch Metadata still have to supply an exact Origin.
        $site = $request->headers->all('Sec-Fetch-Site');
        if (
            ($site !== [] && $site !== ['same-origin'])
            || $request->headers->all('Origin') !== [$request->getSchemeAndHttpHost()]
        ) {
            throw new AccessDeniedHttpException('API writes require a same-origin request.');
        }
    }
}
