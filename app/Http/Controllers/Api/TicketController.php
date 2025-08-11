<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Tickets;
use App\Models\Projects;
use App\Models\TicketStatus;
use App\Models\TicketPriority;
use App\Models\TicketComments;
use App\Models\ProjectMembers;
use App\Models\ProjectMemberRole;
use App\Models\Employee;
use App\Models\User;


use Carbon\Carbon;

class TicketController extends Controller
{
    // Get all tickets
    public function index(Request $request)
    {
        $query = Tickets::with(['user', 'status', 'priority']);
        if ($request->has('team_id')) {
            $employeeIds = Employee::where('team_id', $request->team_id)->pluck('id');
            $query->whereIn('created_by', $employeeIds);
        }
        
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('date_created', [$request->start_date, $request->end_date]);
        } elseif ($request->has('start_date')) {
            $query->whereDate('date_created', '>=', $request->start_date);
        } elseif ($request->has('end_date')) {
            $query->whereDate('date_created', '<=', $request->end_date);
        }

        return response()->json($query->get());
    }

    // Add new comment on ticket
    public function addcomment(Request $request)
    {
        try {

            $request->validate([
                'ticketid' => 'required|integer',
                'userid' => 'required|integer',
                'text' => 'required',
            ]);

            $datetoday = Carbon::now();

            $comment = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => $request->text,
            ]);


        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $comment ?? [],
            'message' => 'Success',
        ], 201);

    }

    // Create a new ticket
    public function new(Request $request)
    {
        try {
            $assignee = 0;
            $ticketstatus = 1;
            $datetoday = Carbon::now();
            $request->validate([
                'project_id' => 'required|integer',
                'created_by' => 'required|integer',
                'subject' => 'required',
                'description' => 'required',
            ]);

            $support = ProjectMemberRole::where('name', 'Support')
            ->first();
            
            if ($support) {
                $defaultAssignee = ProjectMembers::where('project_id', $request->project_id)
                    ->where('roleid', $support->id)
                    ->first();
                
                if ($defaultAssignee) {
                    $assignee = $defaultAssignee->userid;
                    $ticketstatus = 2;
                }
            }

            // Added condition if user is an admin
            if ($request->usertype === 'ADMIN') {
                $user = User::where('id', $request->created_by)->first();
                $acccount = Employee::where('email', $user->email)->first();
                if ($acccount) {
                    $request->created_by = $acccount->id;
                }
                else {
                    $createaccount = Employee::create([
                        'first_name' => $user->name,
                        'last_name' => $user->name,
                        'position' => 'Admin',
                        'username' => $user->employee_id,
                        'email' => $user->email,
                        'type' => 'User',
                        'status' => 'Approved',
                        'department' => $user->department,
                    ]);
                    $request->created_by = $createaccount->id;
                }
            }

            $ticket = Tickets::create([
                'project_id' => $request->project_id,
                'created_by' => $request->created_by,
                'subject' => $request->subject,
                'description' => $request->description,
                'priority' => 4,
                'status' => 1,
                'assignee' => 0,
                'date_created' => $datetoday->toDateString(),
                'date_due'=> now()->addHours(48),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $ticket ?? [],
            'message' => 'Success',
        ], 201);

    }

    // Show a specific ticket
    public function viewbyid($id)
    {
        $ticket = DB::table('tbl_tickets AS ts')
            ->join('tbl_tickets_status AS e', 'ts.status', '=', 'e.id')
            ->where('ts.id', $id)
            ->select([
                'ts.id',
                'ts.project_id',
                'ts.created_by',
                'ts.subject',
                'ts.description',
                'ts.priority',
                'e.name AS status',
                'ts.assignee',
                'ts.date_created',
                'ts.date_resolved',
                'ts.attachment',
                'ts.created_at',
                'ts.updated_at',
            ])
            ->first();

        if ($ticket) {
            $comments = TicketComments::where('ticket_id', $ticket->id)
                ->orderBy('id', 'desc')
                ->get();
            
        }

        return response()->json([
            'data' => $ticket ?? [],
            'comments' => $comments,
            'message' => $ticket ? 'Success' : 'No records found',
        ], 200);

    }

    // Show tickets per user
    public function view($id)
    {
        $tickets = DB::table('tbl_tickets AS ts')
            ->join('tbl_tickets_status AS e', 'ts.status', '=', 'e.id')
            ->leftJoin('accounts AS user', 'ts.assignee', '=', 'user.id')
            ->where('ts.created_by', $id)
            ->select([
                'ts.id',
                'ts.project_id',
                'ts.created_by',
                'ts.subject',
                'ts.description',
                'ts.priority',
                'ts.status AS statusid',
                'e.name AS status',
                'ts.assignee',
                DB::raw("CONCAT(user.first_name, ' ', user.last_name) AS assigneeName"),
                'ts.date_created',
                'ts.date_resolved',
                'ts.attachment',
                'ts.created_at',
                'ts.updated_at',
            ])
            ->orderBy('ts.id', 'desc')
            ->get();

        if (count($tickets) > 0)
        {
            $results = [];
            foreach ($tickets as $ticket)
            {
                $comments = TicketComments::where('ticket_id', $ticket->id)
                    ->orderBy('id', 'desc')
                    ->get();

                foreach ($comments as $comment)
                {
                    $postedByEmployee = Employee::where('id', $comment->posted_by)->first();
                    if ($postedByEmployee) {
                        $comment->posted_by_name = $postedByEmployee->first_name . ' ' . $postedByEmployee->last_name . ' (' . $postedByEmployee->position . ')'; // Better to use a new attribute
                    }
                }

                $createdByEmployee = Employee::where('id', $ticket->created_by)->first();

                if ($createdByEmployee) {
                    $ticket->created_by_name = $createdByEmployee->first_name . ' ' . $createdByEmployee->last_name; // Better to use a new attribute
                    $assigneeRoleid = ProjectMembers::where('project_id', $ticket->project_id)
                                        ->where('userid', $ticket->assignee)
                                        ->first();
                    if ($assigneeRoleid)
                    {
                        $assigneeRoleName = ProjectMemberRole::where('id', $assigneeRoleid->roleid)->first();
                        if ($assigneeRoleName)
                        {
                            $rolename = $assigneeRoleName->name;
                            $ticket->assigneeName .= " (" . $rolename . ")"; // Better to use a new attribute
                        }
                    }
                }

                $results[] = $ticket;
                $results[] = [
                    'comments' => $comments
                ];
            }
        }
        return response()->json([
            'data' => $results ?? [],
            'message' => count($tickets) > 0 ? 'Success' : 'No records found',
        ], 200);

    }

    // Show tickets per user
    public function assigneebyid($id)
    {
        $tickets = DB::table('tbl_tickets AS ts')
            ->join('tbl_tickets_status AS e', 'ts.status', '=', 'e.id')
            ->join('accounts AS user', 'ts.assignee', '=', 'user.id')
            ->where('ts.assignee', $id)
            ->select([
                'ts.id',
                'ts.project_id',
                'ts.created_by',
                'ts.subject',
                'ts.description',
                'ts.priority',
                'ts.status AS statusid',
                'e.name AS status',
                'ts.assignee',
                'user.first_name AS assigneeName',
                'ts.date_created',
                'ts.date_resolved',
                'ts.date_due',
                'ts.attachment',
                'ts.created_at',
                'ts.updated_at',
            ])
            ->orderBy('ts.id', 'desc')
            ->get();

        if (count($tickets) > 0)
        {
            $results = [];
            $ticketId = 0;
            if ($tickets->contains('statusid', 3)) {
                $ticketWithStatus3 = $tickets->firstWhere('statusid', 3);
                if ($ticketWithStatus3) {
                    $ticketId = $ticketWithStatus3->id;
                }
            }

            foreach ($tickets as $ticket)
            {
                $progessstart = 0;
                if ($ticketId > 0)
                {
                    $progessstart = 1;
                }
                $createdByEmployee = Employee::where('id', $ticket->created_by)->first();
                $ticket->created_by_name = $createdByEmployee->first_name . ' ' . $createdByEmployee->last_name;
                $ticket->progessstart = $progessstart;

                $comments = TicketComments::where('ticket_id', $ticket->id)
                    ->orderBy('id', 'desc')
                    ->get();
                
                foreach ($comments as $comment)
                {
                    $postedByEmployee = Employee::where('id', $comment->posted_by)->first();
                    $comment->posted_by_name = $postedByEmployee->first_name . ' ' .$postedByEmployee->last_name;
                }

                $results[] = $ticket;
                $results[] = [
                    'comments' => $comments
                ];
            }
        }
        return response()->json([
            'data' => $results ?? [],
            'message' => count($tickets) > 0 ? 'Success' : 'No records found',
        ], 200);

    }

    public function recentbyid($id)
    {
        $tickets = DB::table('tbl_tickets AS tickets')
            ->join('tbl_tickets_status AS status', 'tickets.status', '=', 'status.id')
            ->join('accounts AS user', 'tickets.created_by', '=', 'user.id')
            ->join('tbl_projects AS projects', 'tickets.project_id', '=', 'projects.id')
            ->where('tickets.assignee', $id)
            ->select([
                'tickets.id',
                'projects.title AS project_name',
                'tickets.subject AS work_item_title',
                DB::raw("CONCAT(user.first_name, ' ', user.last_name) AS created_by"),
                'tickets.updated_at',
                'status.name AS status',
            ])
            ->orderBy('tickets.updated_at', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            // 'data' => $results ?? [],
            'data' => $tickets ?? [],
            'message' => count($tickets) > 0 ? 'Success' : 'No records found',
        ], 200);

    }

    public function opentickets($id)
    {
        $tickets = DB::table('tbl_tickets AS ts')
            ->join('tbl_tickets_status AS e', 'ts.status', '=', 'e.id')
            ->leftJoin('accounts AS user', 'ts.assignee', '=', 'user.id')
            ->where('ts.status', 1)
            ->select([
                'ts.id',
                'ts.project_id',
                'ts.created_by',
                'ts.subject',
                'ts.description',
                'ts.priority',
                'ts.status AS statusid',
                'e.name AS status',
                'ts.assignee',
                'user.first_name AS assigneeName',
                'ts.date_created',
                'ts.date_resolved',
                'ts.date_due',
                'ts.attachment',
                'ts.created_at',
                'ts.updated_at',
            ])
            ->orderBy('ts.id', 'desc')
            ->get();

        if (count($tickets) > 0)
        {
            $results = [];

            $ticketinprog = Tickets::where('assignee', $id)
                ->where('status', 3)
                ->get();

            $progessstart = 0;
            if (count($ticketinprog) > 0)
            {
                $progessstart = 1;
            }

            foreach ($tickets as $ticket)
            {

               $ticket->progessstart = $progessstart;

               $comments = TicketComments::where('ticket_id', $ticket->id)
                    ->orderBy('id', 'desc')
                    ->get();

                foreach ($comments as $comment)
                {
                    $postedByEmployee = Employee::where('id', $comment->posted_by)->first();
                    if ($postedByEmployee) {
                        $comment->posted_by_name = $postedByEmployee->first_name; // Better to use a new attribute
                    }
                }

                $createdByEmployee = Employee::where('id', $ticket->created_by)->first();

                if ($createdByEmployee) {
                    $ticket->created_by_name = $createdByEmployee->first_name . ' ' . $createdByEmployee->last_name; // Better to use a new attribute
                    $assigneeRoleid = ProjectMembers::where('project_id', $ticket->project_id)
                                        ->where('userid', $ticket->assignee)
                                        ->first();
                    if ($assigneeRoleid)
                    {
                        $assigneeRoleName = ProjectMemberRole::where('id', $assigneeRoleid->roleid)->first();
                        if ($assigneeRoleName)
                        {
                            $rolename = $assigneeRoleName->name;
                            $ticket->assigneeName .= " (" . $rolename . ")"; // Better to use a new attribute
                        }
                    }
                }

                $results[] = $ticket;
                $results[] = [
                    'comments' => $comments
                ];
            }
        }
        return response()->json([
            'data' => $results ?? [],
            'message' => count($tickets) > 0 ? 'Success' : 'No records found',
        ], 200);

    }

    public function getAllProjects()
    {
        $projects = Projects::all()->makeHidden(['emoji','background_image']);
        
        return response()->json([
            'data' => $projects ?? [],
            'message' => 'Success',
        ], 200);
    }

    public function getProjectId($id)
    {
        $project = Projects::find($id);

        return response()->json([
            'data' => $project ?? [],
            'message' => 'Success',
        ], 200);
    }
    
    public function getProjectMember($id)
    {
        $projects = ProjectMembers::where('userid', $id)
            ->get();

        return response()->json([
            'data' => $projects ?? [],
            'count' => count($projects),
            'message' => 'Success',
        ], 200);
    }

    public function getProjectMembers($projectid)
    {
        $projects = ProjectMembers::with('employee','role')
            ->where('project_id', $projectid)
            ->get();


        return response()->json([
            'data' => $projects ?? [],
            'count' => count($projects),
            'message' => 'Success',
        ], 200);
    }

    public function getStatus()
    {
        $ticketstatus = TicketStatus::all();
        
        return response()->json([
            'data' => $ticketstatus ?? [],
            'message' => 'Success',
        ], 200);
    }

    public function getStatusId($id)
    {
        $ticketstatusid = TicketStatus::find($id);

        return response()->json([
            'data' => $ticketstatusid ?? [],
            'message' => 'Success',
        ], 200);
    }

    public function getPriority()
    {
        $ticketpriority = TicketPriority::all();
        
        return response()->json([
            'data' => $ticketpriority ?? [],
            'message' => 'Success',
        ], 200);
    }

    public function getPriorityId($id)
    {
        $ticketpriorityid = TicketPriority::find($id);

        return response()->json([
            'data' => $ticketpriorityid ?? [],
            'message' => 'Success',
        ], 200);
    }

    public function updateTicketStart(Request $request)
    {
        try {

            $request->validate([
                'ticketid' => 'required|integer',
                'userid' => 'required|integer',
            ]);

            $datetoday = Carbon::now();

            $comment = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => 'Updating status to in progress.',
            ]);

            $ticket = Tickets::where('id', $request->ticketid)
                ->first();
            
            if ($ticket) {
                $ticket->status = 3;
                $ticket->assignee = $request->userid;
                $ticket->save();
            }

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $comment ?? [],
            'status' => 3,
            'message' => 'Success',
        ], 201);

    }

    public function updateTicketPause(Request $request)
    {
        try {

            $request->validate([
                'ticketid' => 'required|integer',
                'userid' => 'required|integer',
            ]);

            $datetoday = Carbon::now();

            $comment = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => 'Updating status to on hold.',
            ]);

            $ticket = Tickets::where('id', $request->ticketid)
                ->first();
            
            if ($ticket) {
                $ticket->status = 4;
                $ticket->save();
            }

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $comment ?? [],
            'status' => 4,
            'message' => 'Success',
        ], 201);

    }

    public function updateTicketDone(Request $request)
    {
        try {

            $request->validate([
                'ticketid' => 'required|integer',
                'userid' => 'required|integer',
            ]);

            $datetoday = Carbon::now();

            $comment = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => 'Updating status to resolve.',
            ]);

            $ticket = Tickets::where('id', $request->ticketid)
                ->first();
            
            if ($ticket) {
                $ticket->status = 5;
                $ticket->date_resolved = now();
                $ticket->save();
            }

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $comment ?? [],
            'status' => 5,
            'message' => 'Success',
        ], 201);

    } 
    
    public function updateTicketReject(Request $request)
    {
        try {

            $request->validate([
                'ticketid' => 'required|integer',
                'userid' => 'required|integer',
                'text' => 'required',
            ]);

            $datetoday = Carbon::now();

            $comment = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => 'Updating status reject.',
            ]);

            $comment2 = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => $request->text,
            ]);

            $ticket = Tickets::where('id', $request->ticketid)
                ->first();
            
            if ($ticket) {
                $ticket->status = 6;
                $ticket->save();
            }

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $comment2 ?? [],
            'status' => 6,
            'message' => 'Success',
        ], 201);

    } 

    public function updateTicketAssignee(Request $request)
    {
        try {

            $request->validate([
                'ticketid' => 'required|integer',
                'userid' => 'required|integer',
                'assignee' => 'required|integer',
            ]);

            $datetoday = Carbon::now();

            $comment = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => 'Assignee updated!',
            ]);

            $ticket = Tickets::where('id', $request->ticketid)
                ->first();
            
            if ($ticket) {
                $ticket->assignee = $request->assignee;
                $ticket->status = 2;
                $ticket->save();
            }

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $comment ?? [],
            'Assignee' => $request->assignee,
            'message' => 'Success',
        ], 201);

    } 

    public function updateTicketpriority(Request $request)
    {
        try {

            $request->validate([
                'ticketid' => 'required|integer',
                'userid' => 'required|integer',
                'priority' => 'required|integer',
            ]);

            $datetoday = Carbon::now();
            
            $priorityhours = TicketPriority::where('id', $request->priority)->first();

            $comment = TicketComments::create([
                'ticket_id' => $request->ticketid,
                'posted_by' => $request->userid,
                'date_posted' => $datetoday->toDateString(),
                'text' => 'Priority updated to ' . $priorityhours->name . '. New due date is: ' . now()->addHours($priorityhours->hours) . '.',
            ]);

            $ticket = Tickets::where('id', $request->ticketid)
                ->first();
            
            if ($ticket) {
                $ticket->priority = $request->priority;
                $ticket->date_due = now()->addHours($priorityhours->hours);
                $ticket->save();
            }

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $comment ?? [],
            'Priority' => $request->priority,
            'message' => 'Success',
        ], 201);

    } 

    // Update an existing ticket
    public function update(Request $request, $id)
    {
        $ticket = Tickets::findOrFail($id);
        $ticket->update($request->all());
        return response()->json($ticket);
    }

    // Delete a ticket
    public function destroy($id)
    {
        Ticket::destroy($id);
        return response()->json(null, 204);  // 204 status code for no content
    }

    public function getDailyAnalytics(Request $request)
    {
        $startDate = $request->query('start_date') ?? now()->startOfMonth()->toDateString();
        $endDate = $request->query('end_date') ?? now()->toDateString();

        $created = Tickets::selectRaw('DATE(date_created) as day, COUNT(*) as count')
            ->whereBetween('date_created', [$startDate, $endDate])
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        $resolved = Tickets::selectRaw('DATE(date_resolved) as day, COUNT(*) as count')
            ->whereNotNull('date_resolved')
            ->whereBetween('date_resolved', [$startDate, $endDate])
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        return response()->json([
            'tickets_created' => $created,
            'tickets_resolved' => $resolved,
        ]);
    }

    public function getMonthlyAnalytics(Request $request)
    {
        // Default year: current year, but can be customized
        $year = $request->query('year') ?? now()->year;

        // Prepare array of months Jan-Dec
        $months = [];
        for ($m = 1; $m <= 12; $m++) {
            $monthKey = sprintf('%04d-%02d', $year, $m); // '2025-01'
            $months[$monthKey] = [
                'month' => $monthKey,
                'tickets_created' => 0,
                'tickets_resolved' => 0,
            ];
        }

        // Query created tickets by month
        $created = Tickets::selectRaw('DATE_FORMAT(date_created, "%Y-%m") as month, COUNT(*) as count')
            ->whereYear('date_created', $year)
            ->groupBy('month')
            ->get();

        foreach ($created as $row) {
            if (isset($months[$row->month])) {
                $months[$row->month]['tickets_created'] = $row->count;
            }
        }

        // Query resolved tickets by month
        $resolved = Tickets::selectRaw('DATE_FORMAT(date_resolved, "%Y-%m") as month, COUNT(*) as count')
            ->whereYear('date_resolved', $year)
            ->whereNotNull('date_resolved')
            ->groupBy('month')
            ->get();

        foreach ($resolved as $row) {
            if (isset($months[$row->month])) {
                $months[$row->month]['tickets_resolved'] = $row->count;
            }
        }

        // Final list (preserves Jan-Dec order)
        return response()->json([
            'data' => array_values($months),
            'year' => $year,
        ]);
    }
    
    public function getDailyAnalyticsByPriority(Request $request)
    {
        $startDate = $request->query('start_date') ?? now()->startOfMonth()->toDateString();
        $endDate = $request->query('end_date') ?? now()->toDateString();

        // Group by priority and sum all tickets created in the date range (all days combined)
        $data = Tickets::selectRaw('priority, COUNT(*) as count')
            ->whereBetween('date_created', [$startDate, $endDate])
            ->groupBy('priority')
            ->orderBy('priority')
            ->get();

        // Map priority IDs to Names
        $priorities = TicketPriority::pluck('name', 'id');

        // Format output as array of { priority: name, count: x }
        $result = $data->map(function($item) use ($priorities) {
            return [
                'priority' => $priorities[$item->priority] ?? 'Unknown',
                'count' => $item->count,
            ];
        })->values();

        return response()->json([
            'start_date' => $startDate,
            'end_date' => $endDate,
            'data' => $result,
        ]);
    }

    public function getMonthlyAnalyticsByPriority(Request $request)
    {
        $year = $request->query('year') ?? now()->year;

        // Get all tickets created in the year, grouped by priority (sum total tickets in that year)
        $data = Tickets::selectRaw('priority, COUNT(*) as count')
            ->whereYear('date_created', $year)
            ->groupBy('priority')
            ->orderBy('priority')
            ->get();

        // Map priority IDs to Names
        $priorities = TicketPriority::pluck('name', 'id');

        $result = $data->map(function($item) use ($priorities) {
            return [
                'priority' => $priorities[$item->priority] ?? 'Unknown',
                'count' => $item->count,
            ];
        })->values();

        return response()->json([
            'year' => $year,
            'data' => $result,
        ]);
    }

}
