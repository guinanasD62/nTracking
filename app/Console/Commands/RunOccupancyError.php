<?php

namespace App\Console\Commands;

use App\Models\OccupancyError;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class RunOccupancyError extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:run-occupancy-error';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Resend employee productivity that encounter an error to sesame API';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Reprocessing occupancy errors...');

        // Get all errors with status 0 (unprocessed)
        $errors = OccupancyError::where('status', 0)->get();

        if ($errors->isEmpty()) {
            $this->info('No errors to reprocess.');
            return Command::SUCCESS;
        }

        foreach ($errors as $error) {
            $response = null;
            try {
                $this->info("Reprocessing EmpId: {$error->employee_id}, Date: {$error->date}");

                // Example API endpoint
                $sesame_url = 'https://uatnprofiler.novatechset.com/nprofilerapi/api/empproductive';

                // Prepare data
                $data = [
                    'EmpId' => $error->employee_id,
                    'Date' => $error->date,
                    'Productive' => $error->productive,
                ];

                // Send data to the API
                $response = Http::post($sesame_url, $data);

                if ($response->successful()) {
                    $this->info("Successfully reprocessed EmpId: {$error->employee_id}");

                    // Update error status and response
                    $error->update([                        
                        'status' => $response->status(),
                        'response' => $response->body(),
                        'sent' => 1,
                    ]);
                } else {
                    throw new \Exception('Failed with status ' . $response->status());
                }
            } catch (\Exception $e) {
                $status = $response ? $response->status() : 0;
                $body = $response ? $response->body() : $e->getMessage();
                $this->error("Failed to reprocess EmpId: {$error->employee_id}. Response: {$body}");
                // Update error status and response
                $error->update([                        
                    'status' => $status,
                    'response' => $body,
                    'sent' => 0,
                ]);
                $this->error("Error processing EmpId: {$error->employee_id}. Error: {$e->getMessage()}");
            }
        }

        $this->info('Reprocessing completed.');
        return Command::SUCCESS;
    }
}
