<?php

declare(strict_types=1);

namespace App\Tests\Unit\Service;

use App\Entity\Todo;
use App\Entity\User;
use App\Repository\TodoRepository;
use App\Repository\UserRepository;
use App\Service\TodoKeyGenerator;
use App\Service\TodoService;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\TestCase;

final class TodoServiceTest extends TestCase
{
    public function testCreateAssignsKeyAfterTheLastIssuedOne(): void
    {
        $owner = new User('alice', 'hash');

        $todo = $this->service(lastNumber: 4)->create($owner, 'Buy milk', null);

        self::assertSame('ZEN00005', $todo->key);
        self::assertSame(5, $owner->lastTodoNumber);
    }

    public function testUpdateKeepsDescriptionWhenItIsNotSent(): void
    {
        $owner = new User('alice', 'hash');
        $todo = new Todo($owner, 'ZEN00001', 'Buy milk', 'Two bottles');

        $this->service(found: $todo)->update($owner, $todo->key, ['completed' => true]);

        self::assertTrue($todo->completed);
        self::assertSame('Two bottles', $todo->description);
    }

    public function testUpdateClearsDescriptionWhenItIsNull(): void
    {
        $owner = new User('alice', 'hash');
        $todo = new Todo($owner, 'ZEN00001', 'Buy milk', 'Two bottles');

        $this->service(found: $todo)->update($owner, $todo->key, ['description' => null]);

        self::assertNull($todo->description);
    }

    public function testDeleteMarksTodoAsDeleted(): void
    {
        $owner = new User('alice', 'hash');
        $todo = new Todo($owner, 'ZEN00001', 'Buy milk', null);

        $deleted = $this->service(found: $todo)->delete($owner, $todo->key);

        self::assertTrue($deleted);
        self::assertNotNull($todo->deletedAt);
    }

    private function service(?Todo $found = null, int $lastNumber = 0): TodoService
    {
        $todos = $this->createStub(TodoRepository::class);
        $todos->method('findActive')->willReturn($found);
        $users = $this->createStub(UserRepository::class);
        $users->method('getLastTodoNumberForUpdate')->willReturn($lastNumber);
        $entities = $this->createStub(EntityManagerInterface::class);
        $entities->method('wrapInTransaction')->willReturnCallback(static fn (callable $work) => $work());

        return new TodoService($entities, $todos, $users, new TodoKeyGenerator('ZEN', '5'));
    }
}
