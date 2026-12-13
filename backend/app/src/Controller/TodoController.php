<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\ErrorResponse;
use App\Dto\Todo\CreateTodoRequest;
use App\Dto\Todo\TodoResponse;
use App\Entity\User;
use App\Repository\TodoRepository;
use App\Service\TodoService;
use JsonException;
use Nelmio\ApiDocBundle\Attribute\Model;
use OpenApi\Attributes as OA;
use OverflowException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\UnsupportedMediaTypeHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/todos', name: 'todo_', requirements: ['key' => '[A-Za-z]+[0-9]+'], format: 'json')]
final readonly class TodoController
{
    public function __construct(
        private TodoRepository $todos,
        private TodoService $todoService,
    ) {
    }

    #[Route('', name: 'list', methods: ['GET'])]
    #[OA\Get(
        summary: "List the current user's active tasks in creation order",
        security: [['sessionCookie' => []]],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Active tasks',
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: new Model(type: TodoResponse::class))),
            ),
            new OA\Response(response: 401, description: 'Authentication required', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        return new JsonResponse(array_map(TodoResponse::fromTodo(...), $this->todos->listActive($user)));
    }

    #[Route('', name: 'create', methods: ['POST'])]
    #[OA\Post(
        summary: 'Create a task',
        security: [['sessionCookie' => []]],
        responses: [
            new OA\Response(response: 201, description: 'Task created', content: new Model(type: TodoResponse::class)),
            new OA\Response(response: 400, description: 'Invalid payload', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 401, description: 'Authentication required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 403, description: 'Same-origin request required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(
                response: 409, description: 'No more keys fit the configured digit count',
                content: new Model(type: ErrorResponse::class),
            ),
            new OA\Response(response: 415, description: 'Request body must be JSON', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function create(
        #[CurrentUser] User $user,
        #[MapRequestPayload(
            acceptFormat: 'json',
            serializationContext: ['allow_extra_attributes' => false, 'collect_extra_attributes_errors' => true],
            validationFailedStatusCode: Response::HTTP_BAD_REQUEST,
        )]
        CreateTodoRequest $payload,
    ): JsonResponse {
        if (!$this->validTitle($payload->title) || str_contains($payload->description ?? '', "\0")) {
            throw new BadRequestHttpException('Supply a valid title and an optional description.');
        }

        try {
            $todo = $this->todoService->create($user, trim($payload->title), $payload->description);
        } catch (OverflowException) {
            return new JsonResponse(
                new ErrorResponse('No more task keys fit the configured digit count.'),
                Response::HTTP_CONFLICT,
            );
        }

        return new JsonResponse(TodoResponse::fromTodo($todo), Response::HTTP_CREATED);
    }

    #[Route('/{key}', name: 'detail', methods: ['GET'])]
    #[OA\Get(
        summary: 'Get a task',
        security: [['sessionCookie' => []]],
        parameters: [
            new OA\Parameter(
                name: 'key',
                description: 'Displayed task key',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string'),
                example: 'ZEN00001',
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Task', content: new Model(type: TodoResponse::class)),
            new OA\Response(response: 401, description: 'Authentication required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 404, description: 'Task not found', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function detail(#[CurrentUser] User $user, string $key): JsonResponse
    {
        $todo = $this->todos->findActive($user, $key);

        return $todo === null ? $this->notFound() : new JsonResponse(TodoResponse::fromTodo($todo));
    }

    #[Route('/{key}', name: 'update', methods: ['PATCH'])]
    #[OA\Patch(
        summary: 'Edit a task or mark it complete or incomplete',
        security: [['sessionCookie' => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                minProperties: 1,
                properties: [
                    new OA\Property(property: 'title', type: 'string', minLength: 1),
                    new OA\Property(
                        property: 'description',
                        description: 'Send null to clear the description',
                        type: 'string',
                        nullable: true,
                    ),
                    new OA\Property(property: 'completed', type: 'boolean'),
                ],
                type: 'object',
                additionalProperties: false,
            ),
        ),
        parameters: [
            new OA\Parameter(
                name: 'key',
                description: 'Displayed task key',
                in: 'path', required: true, schema: new OA\Schema(type: 'string'), example: 'ZEN00001'),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Task', content: new Model(type: TodoResponse::class)),
            new OA\Response(response: 400, description: 'Invalid payload', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 401, description: 'Authentication required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 403, description: 'Same-origin request required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 404, description: 'Task not found', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 415, description: 'Request body must be JSON', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function update(#[CurrentUser] User $user, string $key, Request $request): JsonResponse
    {
        if ($request->getContentTypeFormat() !== 'json') {
            throw new UnsupportedMediaTypeHttpException('The request body must be JSON.');
        }

        try {
            $changes = json_decode($request->getContent(), true, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw new BadRequestHttpException('Request payload contains invalid JSON.', $exception);
        }

        if (!is_array($changes) || $changes === [] || array_diff_key($changes, [
            'title' => true,
            'description' => true,
            'completed' => true,
        ]) !== []) {
            throw new BadRequestHttpException('Supply at least one of title, description or completed.');
        }
        if (array_key_exists('title', $changes)) {
            if (!is_string($changes['title']) || !$this->validTitle($changes['title'])) {
                throw new BadRequestHttpException('Supply a valid title.');
            }
            $changes['title'] = trim($changes['title']);
        }
        $description = $changes['description'] ?? null;
        if ($description !== null && (!is_string($description) || str_contains($description, "\0"))) {
            throw new BadRequestHttpException('Supply a valid description or null.');
        }
        if (array_key_exists('completed', $changes) && !is_bool($changes['completed'])) {
            throw new BadRequestHttpException('Completed must be a boolean.');
        }

        $todo = $this->todoService->update($user, $key, $changes);

        return $todo === null ? $this->notFound() : new JsonResponse(TodoResponse::fromTodo($todo));
    }

    #[Route('/{key}', name: 'delete', methods: ['DELETE'])]
    #[OA\Delete(
        summary: 'Delete a task',
        security: [['sessionCookie' => []]],
        parameters: [
            new OA\Parameter(
                name: 'key',
                description: 'Displayed task key',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string'),
                example: 'ZEN00001',
            ),
        ],
        responses: [
            new OA\Response(response: 204, description: 'Task deleted'),
            new OA\Response(response: 401, description: 'Authentication required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 403, description: 'Same-origin request required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 404, description: 'Task not found', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function delete(#[CurrentUser] User $user, string $key): Response
    {
        return $this->todoService->delete($user, $key)
            ? new Response(status: Response::HTTP_NO_CONTENT)
            : $this->notFound();
    }

    private function notFound(): JsonResponse
    {
        return new JsonResponse(new ErrorResponse('Task not found.'), Response::HTTP_NOT_FOUND);
    }

    private function validTitle(string $title): bool
    {
        return preg_match('/\S/u', $title) === 1 && !str_contains($title, "\0");
    }
}
