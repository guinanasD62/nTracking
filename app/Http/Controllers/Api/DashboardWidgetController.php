<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Widget;
use App\Models\UserWidget;
use Illuminate\Support\Facades\Auth;

class DashboardWidgetController extends Controller
{
    public function getAllWidgets()
    {
        $widgets = Widget::all();

        return response()->json([
            'status' => 'success',
            'data' => $widgets
        ]);
    }
    /**
     * Fetch user widgets
     */
    public function index()
    {  
        $widgets = UserWidget::where('user_id', Auth::id())->pluck('widget_id');

        return response()->json([
            'status' => 'success',
            'data' => $widgets
        ]);
    }

    /**
     * Save user widgets
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'widgets' => 'present|array',
            'widgets.*.id' => 'present|integer',
        ]);

        // Delete old widgets
        UserWidget::where('user_id', Auth::id())->delete();

        // Insert new widgets
        $insertData = collect($validated['widgets'])->map(function ($widget) {
            return [
                'user_id' => Auth::id(),
                'widget_id' => $widget['id'],                
                'created_at' => now(),
                'updated_at' => now(),
            ];
        })->toArray();

        UserWidget::insert($insertData);

        return response()->json([
            'status' => 'success',
            'message' => 'Widgets updated successfully'
        ]);
    }

    public function addWidget(Request $request)
    {
        $request->validate([
            'widget_id' => 'required|integer'
        ]);

        UserWidget::firstOrCreate([
            'user_id' => Auth::id(),
            'widget_id' => $request->widget_id,
        ]);

        return response()->json(['status' => 'success']);
    }

    public function removeWidget(Request $request)
    {
        $request->validate([
            'widget_id' => 'required|integer'
        ]);

        UserWidget::where('user_id', Auth::id())
                ->where('widget_id', $request->widget_id)
                ->delete();

        return response()->json(['status' => 'success']);
    }
}
