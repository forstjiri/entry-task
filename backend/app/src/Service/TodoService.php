<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Todo;
use App\Entity\User;
use App\Repository\TodoRepository;
use App\Repository\UserRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class TodoService
{
    public function __construct(
        private EntityManagerInterface $entities,
        private TodoRepository $todos,
        private UserRepository $users,
        private TodoKeyGenerator $keys,
    ) {
    }

    public function create(User $owner, string $title, ?string $description): Todo
    {
        return $this->entities->wrapInTransaction(function () use ($owner, $title, $description): Todo {
            $lastNumber = $this->users->getLastTodoNumberForUpdate($owner);
            $owner->lastTodoNumber = $this->keys->nextNumber($lastNumber);
            $todo = new Todo(
                $owner,
                $this->keys->format($owner->lastTodoNumber),
                $title,
                $description,
            );
            $this->entities->persist($todo);

            return $todo;
        });
    }

    /** @param array{title?: string, description?: ?string, completed?: bool} $changes */
    public function update(User $owner, string $key, array $changes): ?Todo
    {
        return $this->entities->wrapInTransaction(function () use ($owner, $key, $changes): ?Todo {
            $todo = $this->todos->findActive($owner, $key, LockMode::PESSIMISTIC_WRITE);
            $todo?->edit($changes);

            return $todo;
        });
    }

    public function delete(User $owner, string $key): bool
    {
        return $this->entities->wrapInTransaction(function () use ($owner, $key): bool {
            $todo = $this->todos->findActive($owner, $key, LockMode::PESSIMISTIC_WRITE);
            if ($todo === null) {
                return false;
            }

            $todo->delete();

            return true;
        });
    }
}
