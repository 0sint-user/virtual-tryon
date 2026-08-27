import { TryOnJob } from "../entities/TryOnJob";

export interface TryOnSubmitCommand {
  readonly personImageUrl: string;
  readonly productImageUrl: string;
  readonly variants: number;
}

export interface ITryOnProvider {
  readonly name: string;
  submit(command: TryOnSubmitCommand, signal?: AbortSignal): Promise<TryOnJob>;
  fetchJob(jobId: string, signal?: AbortSignal): Promise<TryOnJob>;
  cancel(jobId: string, signal?: AbortSignal): Promise<void>;
}
