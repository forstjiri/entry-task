<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\Auth\CredentialsRequest;
use App\Dto\Auth\UserResponse;
use App\Dto\ErrorResponse;
use App\Entity\User;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Nelmio\ApiDocBundle\Attribute\Model;
use OpenApi\Attributes as OA;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Exception\UnsupportedMediaTypeHttpException;
use Symfony\Component\PasswordHasher\Hasher\PasswordHasherFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/auth', name: 'auth_')]
final readonly class AuthController
{
    public function __construct(
        private EntityManagerInterface         $entities,
        private PasswordHasherFactoryInterface $passwordHashers,
        private Security                       $security,
    ) {
    }

    #[Route('/register', name: 'register', methods: ['POST'])]
    #[OA\Post(
        summary: 'Register an account and start a session',
        security: [],
        responses: [
            new OA\Response(
                response: 201,
                description: 'Signed in and session cookie issued',
                headers: [new OA\Header(header: 'Set-Cookie', schema: new OA\Schema(type: 'string'))],
                content: new Model(type: UserResponse::class),
            ),
            new OA\Response(response: 400, description: 'Invalid payload', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 403, description: 'Same-origin request required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 409, description: 'Username already registered', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 415, description: 'Request body must be JSON', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function register(
        #[MapRequestPayload(acceptFormat: 'json', validationFailedStatusCode: Response::HTTP_BAD_REQUEST)]
        CredentialsRequest $credentials,
    ): JsonResponse {
        $passwordHash = $this->passwordHashers->getPasswordHasher(User::class)->hash($credentials->password);
        $user = new User($credentials->username, $passwordHash);
        $this->entities->persist($user);

        try {
            $this->entities->flush();
        } catch (UniqueConstraintViolationException) {
            return new JsonResponse(new ErrorResponse('This username is already registered.'), Response::HTTP_CONFLICT);
        }

        $this->security->login($user);

        return $this->userResponse($user, Response::HTTP_CREATED);
    }

    #[Route('/login', name: 'login', methods: ['POST'])]
    #[OA\Post(
        summary: 'Sign in with a username and password',
        security: [],
        requestBody: new OA\RequestBody(required: true, content: new Model(type: CredentialsRequest::class)),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Signed in and session cookie issued',
                headers: [new OA\Header(header: 'Set-Cookie', schema: new OA\Schema(type: 'string'))],
                content: new Model(type: UserResponse::class),
            ),
            new OA\Response(response: 400, description: 'Invalid payload', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 401, description: 'Invalid credentials', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 403, description: 'Same-origin request required', content: new Model(type: ErrorResponse::class)),
            new OA\Response(response: 415, description: 'Request body must be JSON', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function login(Request $request, #[CurrentUser] ?User $user): JsonResponse
    {
        if (!str_contains($request->getContentTypeFormat() ?? '', 'json')) {
            throw new UnsupportedMediaTypeHttpException('The request body must be JSON.');
        }
        if ($user === null) {
            return new JsonResponse(new ErrorResponse('Invalid credentials.'), Response::HTTP_UNAUTHORIZED);
        }

        return $this->userResponse($user);
    }

    #[Route('/me', name: 'me', methods: ['GET'])]
    #[OA\Get(
        summary: 'Get the signed-in user',
        security: [['sessionCookie' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Current user', content: new Model(type: UserResponse::class)),
            new OA\Response(response: 401, description: 'Authentication required', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        return $this->userResponse($user);
    }

    #[Route('/logout', name: 'logout', methods: ['POST'])]
    #[OA\Post(
        summary: 'End the current session',
        security: [],
        responses: [
            new OA\Response(response: 204, description: 'Session ended'),
            new OA\Response(response: 403, description: 'Same-origin request required', content: new Model(type: ErrorResponse::class)),
        ],
    )]
    public function logout(): Response
    {
        return new Response(status: Response::HTTP_NO_CONTENT);
    }

    private function userResponse(User $user, int $status = Response::HTTP_OK): JsonResponse
    {
        return new JsonResponse(
            new UserResponse($user->id, $user->username),
            $status,
            ['Cache-Control' => 'no-store'],
        );
    }
}
