<?php

declare(strict_types=1);

namespace App\EventListener;

use App\Dto\ErrorResponse;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\KernelEvents;

final class ApiExceptionSubscriber implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [KernelEvents::EXCEPTION => 'onKernelException'];
    }

    public function onKernelException(ExceptionEvent $event): void
    {
        $exception = $event->getThrowable();
        if (
            !$event->isMainRequest()
            || !str_starts_with(rawurldecode($event->getRequest()->getPathInfo()), '/api/')
            || !$exception instanceof HttpExceptionInterface
        ) {
            return;
        }

        $status = $exception->getStatusCode();
        if ($status >= 500) {
            return;
        }

        $message = $exception->getMessage() ?: (Response::$statusTexts[$status] ?? 'Request failed.');
        $event->setResponse(new JsonResponse(new ErrorResponse($message), $status, $exception->getHeaders()));
    }
}
