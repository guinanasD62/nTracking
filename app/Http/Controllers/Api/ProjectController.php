<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Projects;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index()
    {
        $projects = Projects::all();
        foreach ($projects as $project) {
            if ($project->background_image) {
                $project->background_image = 'data:image/png;base64,' . base64_encode($project->background_image);
            }
        }
                
        return response()->json($projects);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255|unique:tbl_projects,title',
            'description' => 'required|string',            
            'emoji' => 'nullable|string|max:10',
            'background_image' => 'nullable|image|mimes:jpg,jpeg,png|max:4096',
        ]);
        
        if ($request->hasFile('background_image')) {
            $validated['background_image'] = file_get_contents($request->file('background_image'));
        } elseif ($request->has('background_image') && $request->input('background_image') === null) {
            $validated['background_image'] = null;
        }

        $project = Projects::create($validated);

        if ($project->background_image) {
            $project->background_image = 'data:image/png;base64,' . base64_encode($project->background_image);
        }

        return response()->json($project, 201);
    }

    public function show($id)
    {
        $project = Projects::findOrFail($id);

        if ($project->background_image) {
            $project->background_image = 'data:image/png;base64,' . base64_encode($project->background_image);
        }

        return response()->json($project);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'emoji' => 'nullable|string|max:10',
            'background_image' => 'nullable|image|mimes:jpg,jpeg,png',
        ]);

        $project = Projects::findOrFail($id);

        if ($request->hasFile('background_image')) {
            $validated['background_image'] = file_get_contents($request->file('background_image'));
        } elseif ($request->has('background_image') && $request->input('background_image') === null) {
            $validated['background_image'] = null;
        }

        $project->update($validated);

        if ($project->background_image) {
            $project->background_image = 'data:image/png;base64,' . base64_encode($project->background_image);
        }

        return response()->json($project);
    }


    public function destroy($id)
    {
        $project = Projects::findOrFail($id);
        $project->delete();

        return response()->json(null, 204);
    }    

}
