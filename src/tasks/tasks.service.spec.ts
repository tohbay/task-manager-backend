import { TasksService } from './tasks.service';
import { TasksRepository } from './tasks.repository';
import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TaskStatus } from './task-status.enum';

const mockTaskRepository = () => ({
  getTasks: jest.fn(),
  findTaskById: jest.fn(),
});

const mockUser = {
  username: 'Bruno',
  id: 'someId',
  password: 'somePassword',
  tasks: [],
};

const mockTasks = [
  {
    id: '1',
    title: 'Test task',
    description: 'Test description',
    status: TaskStatus.OPEN,
    user: mockUser,
  },
];

describe('TaskService', () => {
  let tasksService: TasksService;
  let tasksRepository: jest.Mocked<TasksRepository>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: TasksRepository, useFactory: mockTaskRepository },
      ],
    }).compile();

    tasksService = module.get(TasksService);
    tasksRepository = module.get(TasksRepository);
  });

  describe('getTasks', () => {
    it('calls TasksRepository.getTasks and returns the result', async () => {
      tasksRepository.getTasks.mockResolvedValue(mockTasks);
      const result = await tasksService.getTasks({}, mockUser);
      expect(result).toEqual(mockTasks);
    });
  });

  describe('getTaskById', () => {
    it('call TasksRepository.findTaskById and returns the result', async () => {
      const mockTask = {
        title: 'Task title',
        description: 'Task description',
        id: 'someId',
        status: TaskStatus.OPEN,
        user: mockUser,
      };

      tasksRepository.findTaskById.mockResolvedValue(mockTask);
      const result = await tasksService.getTaskById('someId', mockUser);
      expect(result).toEqual(mockTask);
    });

    it('calls TasksRepository.findTaskById and handles an error', async () => {
      tasksRepository.findTaskById.mockRejectedValue(
        new NotFoundException('Task with ID someId not found'),
      );
      await expect(
        tasksService.getTaskById('someId', mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
