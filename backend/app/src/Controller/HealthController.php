<?php

declare(strict_types=1);

namespace App\Controller;

use OpenApi\Attributes as OA;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class HealthController
{
    #[Route('/api/health', name: 'health', methods: ['GET'])]
    #[OA\Get(
        summary: 'Check that the API is running',
        security: [],
        responses: [
            new OA\Response(
                response: 200,
                description: 'The API is running',
                content: new OA\JsonContent(
                    required: ['status'],
                    properties: [new OA\Property(property: 'status', type: 'string', enum: ['ok'])],
                ),
            ),
        ],
    )]
    public function __invoke(): JsonResponse
    {
        return new JsonResponse(['status' => 'ok']);
    }
}
