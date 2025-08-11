<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Projects;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Models\Employee;
use App\Models\ProjectMemberRole;
use App\Models\ProjectMembers;

class ProjectMemberRoleController extends Controller
{
    public function index()
    {
        $roles = ProjectMemberRole::select('id', 'name')->get();
        return response()->json($roles);
    }

    public function getProjectMemberData(Request $request, $projectId)
    {
        $project = Projects::findOrFail($projectId);
        
        $teamid = $request->input('teamid');

        $employees = Employee::where('team_id', $teamid)
            ->select('id', 'first_name', 'last_name')
            ->get();

        $roles = ProjectMemberRole::select('id', 'name')->get();
        $members = ProjectMembers::with('employee', 'role')
            ->where('project_id', $projectId)
            ->get();

        return response()->json([
            'employees' => $employees,
            'roles' => $roles,
            'members' => $members
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:tbl_projects,id',
            'userid' => 'required|exists:accounts,id',
            'roleid' => 'required|exists:tbl_project_member_role,id',
            'userid' => [
                'required',
                Rule::unique('tbl_project_members')->where(function ($query) use ($request) {
                    return $query->where('project_id', $request->project_id)
                                ->where('userid', $request->userid)
                                ->where('roleid', $request->roleid);
                }),
            ],
        ]);
        
        $projectMember = ProjectMembers::create([
            'project_id' => $validated['project_id'],
            'userid' => $validated['userid'],
            'roleid' => $validated['roleid'],
        ]);
        
        return response()->json($projectMember, 201);
    }
}
