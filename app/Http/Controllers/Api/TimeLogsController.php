<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\TimeLogs;
use App\Models\RunningApps;

use App\Http\Resources\TimeLogResource;
use App\Http\Requests\StoreTimeLogsRequest;
use App\Http\Requests\UpdateTimeLogsRequest;
use App\Models\TrackRecords;
use App\Models\RequestApproval;
use App\Models\Shifts;
use App\Models\ShiftSchedule;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redis;
use Illuminate\Http\Request;

class TimeLogsController extends Controller
{
    private $start = 0;

    private $end = 0;

    private $seconds_ten_min_ttl = 600; // 10min

    private $seconds_month_ttl = 86400; // 1d

    public function __construct()
    {
        date_default_timezone_set(config('app.timezone'));
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return TimeLogResource::collection(TimeLogs::query()->orderBy('id', 'desc')->paginate(10));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTimeLogsRequest $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(TimeLogs $timeLogs)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(TimeLogs $timeLogs)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTimeLogsRequest $request, TimeLogs $timeLogs)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(TimeLogs $timeLogs)
    {
        //
    }

    public function redisGraphData($empid, $date = null)
    {
        $date = Carbon::parse($date) ?? Carbon::now();
        $redis_apps = Redis::hget('graph:' . $empid, $date->toDateString());

        if ($redis_apps != null) {
            return response()->json([
                'redis' => 'hit',
                'data' => json_decode($redis_apps)
            ]);
        } else {
            $apps = RunningApps::with('category')
                ->where('date', $date->toDateString())
                ->where('userid', $empid)
                ->where('status', 'Closed')
                ->whereNot('end_time', null)
                ->select([
                    '*',
                    DB::raw("TIMESTAMPDIFF(SECOND, time, end_time) as duration"),
                    DB::raw("hour(time) as hour")
                ])
                ->get();

            Redis::hset('graph:' . $empid, $date->toDateString(), $apps);
        }

        return response()->json([
            'redis' => 'miss',
            'data' => $apps,
        ]);
    }

    public function graphData($empid, $date = null)
    {
        $needles = [];

        $date = Carbon::parse($date) ?? Carbon::now();
        // $is_past = Carbon::now()->startOfDay()->gt($date);

        // string
        // $redis_apps = Redis::get('graph:' . $empid . ':' . $date->toDateString());

        // hash
        // $redis_apps = Redis::hget('graph:'.$empid, $date->toDateString());

        // if ($redis_apps != "[]" && $redis_apps != null) {
        //     return response()->json([
        //         'redis' => 'hit',
        //         'data' => json_decode($redis_apps),
        //     ]);
        // }

        $apps = RunningApps::with('category')
            ->where('date', $date->toDateString())
            ->where('userid', $empid)
            ->where('status', 'Closed')
            ->whereNot('end_time', null)
            ->select([
                '*',
                DB::raw("TIMESTAMPDIFF(SECOND, time, end_time) as duration"),
                DB::raw("hour(time) as hour")
            ])
            ->get();

        $data_tmp = $apps->groupBy('category.is_productive');
        // $type_keys = $data_tmp->keys();
        $type_keys = [0, 1, 2];

        $types_ = [
            '0' => 'unproductive',
            '1' => 'productive',
            '2' => 'neutral',
        ];

        $types = ['unproductive', 'productive', 'neutral'];
        foreach ($type_keys as $t) {
            $types[$t] = $types_[$t];
            if (!array_key_exists($t, $data_tmp->toArray())) {
                $data_tmp[(string)$t] = [];
            }
        }

        foreach ($types as $int => $type) {
            $hours = [];
            $seconds = [];
            foreach ($data_tmp[(string)$int] as $item) {
                $hour_ = Carbon::parse("{$item->hour}:00:00")->format('H:i');
                if (in_array($hour_, $hours)) {
                    $seconds[$hour_] += $item->duration;
                } else {
                    $hours[] = $hour_;
                    $seconds[$hour_] = $item->duration;
                }
            }
            $needles[$type] = [
                'label' => $hours,
                'value' => array_values($seconds),
            ];
        }

        // $ttl = $is_past ? $this->seconds_month_ttl : $this->seconds_ten_min_ttl;
        // Redis::set('graph:' . $empid . ':' . $date->toDateString(), json_encode($needles), 'EX', $ttl);

        return response()->json([
            // 'redis' => 'miss',
            'data' => count($needles) ? $needles : [
                'productive' => [
                    'label' => [],
                    'value' => []
                ],
                'neutral' => [
                    'label' => [],
                    'value' => []
                ],
                'unproductive' => [
                    'label' => [],
                    'value' => []
                ],
            ],
        ]);
    }

    public function testGraphData($empid, $date = null)
    {
        $needles = [];
        $date = Carbon::parse($date) ?? Carbon::now();

        $apps = RunningApps::with('category')
            ->where('date', $date->toDateString())
            ->where('userid', $empid)
            ->where('status', 'Closed')
            ->whereNot('end_time', null)
            ->select([
                '*',
                DB::raw("TIMESTAMPDIFF(SECOND, time, end_time) as duration"),
                DB::raw("hour(time) as hour")
            ])
            ->get();

        $data_tmp = $apps->groupBy('category.is_productive');
        // $type_keys = $data_tmp->keys();
        $type_keys = [0, 1, 2];

        $types_ = [
            '0' => 'unproductive',
            '1' => 'productive',
            '2' => 'neutral',
        ];

        $types = ['unproductive', 'productive', 'neutral'];
        foreach ($type_keys as $t) {
            $types[$t] = $types_[$t];
            if (!array_key_exists($t, $data_tmp->toArray())) {
                $data_tmp[(string)$t] = [];
            }
        }

        foreach ($types as $int => $type) {
            $hours = [];
            $seconds = [];
            foreach ($data_tmp[(string)$int] as $item) {
                $hour_ = Carbon::parse("{$item->hour}:00:00")->format('H:i');
                if (in_array($hour_, $hours)) {
                    $seconds[$hour_] += $item->duration;
                } else {
                    $hours[] = $hour_;
                    $seconds[$hour_] = $item->duration;
                }
            }
            $needles[$type] = [
                'label' => $hours,
                'value' => array_values($seconds),
            ];
        }

        // $ttl = $is_past ? $this->seconds_month_ttl : $this->seconds_ten_min_ttl;
        // Redis::set('graph:' . $empid . ':' . $date->toDateString(), json_encode($needles), 'EX', $ttl);

        return response()->json([
            // 'redis' => 'miss',
            'data' => count($needles) ? $needles : [
                'productive' => [
                    'label' => [],
                    'value' => []
                ],
                'neutral' => [
                    'label' => [],
                    'value' => []
                ],
                'unproductive' => [
                    'label' => [],
                    'value' => []
                ],
            ],
        ]);
    }

    public function getAppData(Request $request)
    {
        $request->validate([
            'userid' => 'required|exists:accounts,id',
        ]);

        $userid = $request->userid;
        $date = Carbon::parse($request->date) ?? Carbon::now();

        $redis_apps = Redis::get('appdata:' . $userid . ':' . $date->toDateString());
        if ($redis_apps != "[]" && $redis_apps != null) {
            return response()->json([
                'data' => json_decode($redis_apps),
                'message' => 'Success',
                'redis' => true,
            ], 200);
        }

        $apps = RunningApps::with('category')
            ->where('date', $date->toDateString())
            ->where('userid', $userid)
            ->where('status', 'Closed')
            ->whereNot('end_time', null)
            ->get();

        $data_tmp = $apps->groupBy('category.is_productive');
        // $keys = $data_tmp->keys();

        $type_keys = [0, 1, 2];

        $types_ = [
            '0' => 'unproductive',
            '1' => 'productive',
            '2' => 'neutral',
        ];

        $types = ['unproductive', 'productive', 'neutral'];

        $apps = [];
        foreach ($type_keys as $t) {
            if (!array_key_exists($t, $data_tmp->toArray())) {
                $apps[$types[$t]] = [];
                continue;
            }
            $apps[$types[$t]] = $data_tmp[(string)$t];
        }


        // foreach ($types as $type) {
        //     $apps[$type] = $data_tmp[(string)$type];
        // }

        // $apps = [];

        // $keys = [
        //     'unproductive',
        //     'productive',
        //     'neutral',
        // ];
        // foreach ($keys as $key => $value) {
        //     if ($data_tmp[(string)$key] == null)
        //         $data_tmp[$key] = [];

        //     $apps[$value] = $data_tmp[(string)$key];
        // }

        if ($date->isToday())
            Redis::set('appdata:' . $userid . ':' . $date->toDateString(), json_encode($apps), 'EX', 60);
        else
            Redis::set('appdata:' . $userid . ':' . $date->toDateString(), json_encode($apps), 'EX', 600);

        return response()->json([
            'data' => $apps,
            'message' => 'Success',
            'redis' => false,
        ], 200);
    }

    public function getAppDataTest(Request $request)
    {
        $request->validate([
            'userid' => 'required|exists:accounts,id',
        ]);

        $userid = $request->userid;
        $date = Carbon::parse($request->date) ?? Carbon::now();

        $redis_apps = Redis::get('test:' . $userid . ':' . $date->toDateString());
        if ($redis_apps != "[]" && $redis_apps != null) {
            return response()->json([
                'data' => json_decode($redis_apps),
                'message' => 'Success',
                'redis' => true,
            ], 200);
        }

        $apps = RunningApps::with('category')
            ->where('date', $date->toDateString())
            ->where('userid', $userid)
            ->where('status', 'Closed')
            ->whereNot('end_time', null)
            ->get();

        $data_tmp = $apps->groupBy('category.is_productive');
        // $keys = $data_tmp->keys();

        $type_keys = [0, 1, 2];

        $types_ = [
            '0' => 'unproductive',
            '1' => 'productive',
            '2' => 'neutral',
        ];

        $types = ['unproductive', 'productive', 'neutral'];

        $apps = [];
        foreach ($type_keys as $t) {
            if (!array_key_exists($t, $data_tmp->toArray())) {
                $apps[$types[$t]] = [];
                continue;
            }
            $apps[$types[$t]] = $data_tmp[(string)$t];
        }


        // foreach ($types as $type) {
        //     $apps[$type] = $data_tmp[(string)$type];
        // }

        // $apps = [];

        // $keys = [
        //     'unproductive',
        //     'productive',
        //     'neutral',
        // ];
        // foreach ($keys as $key => $value) {
        //     if ($data_tmp[(string)$key] == null)
        //         $data_tmp[$key] = [];

        //     $apps[$value] = $data_tmp[(string)$key];
        // }

        if ($date->isToday())
            Redis::set('test:' . $userid . ':' . $date->toDateString(), json_encode($apps), 'EX', 600);
        else
            Redis::set('test:' . $userid . ':' . $date->toDateString(), json_encode($apps), 'EX', 60);

        return response()->json([
            'data' => $apps,
            'message' => 'Success',
            'redis' => false,
        ], 200);
    }

    public function getUserData(Request $request)
    {
        $request->validate([
            'userid' => 'required|exists:accounts,id',
        ]);

        $userid = $request->userid;
        $date = Carbon::parse($request->date) ?? Carbon::now();


        $UserForApproval = RequestApproval::where('userid', $userid)
            ->where('date', $date->toDateString())
            ->orderBy('id', 'DESC')
            ->get();

        // Ensure $UserForApproval is always returned as a collection/array
        if ($UserForApproval->isEmpty()) {
            $UserForApproval = [];
        } else {
            $UserForApproval = $UserForApproval->toArray();
        }



        $apps = RunningApps::with('categoryteam')
            ->where('date', $date->toDateString())
            ->where('userid', $userid)
            // ->where('status', 'Closed')
            ->whereNot('end_time', null)
            ->get();

        $data_tmp = $apps->groupBy('categoryteam.is_productive');
        // $keys = $data_tmp->keys();

        $type_keys = [0, 1, 2];

        $types_ = [
            '0' => 'unproductive',
            '1' => 'productive',
            '2' => 'neutral',
        ];

        $types = ['unproductive', 'productive', 'neutral'];

        $apps = [];
        foreach ($type_keys as $t) {
            if (!array_key_exists($t, $data_tmp->toArray())) {
                $apps[$types[$t]] = [];
                continue;
            }
            $apps[$types[$t]] = $data_tmp[(string)$t];
        }

        return response()->json([
            'data' => $apps,
            'standbylist' => $UserForApproval,
            'message' => 'Success',
            'date' => $date,
            'redis' => false,
        ], 200);
    }

    public function getUserDatawCat(Request $request)
    {
        $request->validate([
            'userid' => 'required|exists:accounts,id',
        ]);

        $userid = $request->userid;
        $date = Carbon::parse($request->date) ?? Carbon::now();


        $UserForApproval = RequestApproval::where('userid', $userid)
            ->where('date', $date->toDateString())
            ->orderBy('id', 'DESC')
            ->get();

        // Ensure $UserForApproval is always returned as a collection/array
        if ($UserForApproval->isEmpty()) {
            $UserForApproval = [];
        } else {
            $UserForApproval = $UserForApproval->toArray();
        }



        $apps = RunningApps::with('categoryteam')
            ->where('date', $date->toDateString())
            ->where('userid', $userid)
            // ->where('status', 'Closed')
            ->whereNot('end_time', null)
            ->get();

        $data_tmp = $apps->groupBy('categoryteam.is_productive');
        // $keys = $data_tmp->keys();

        $type_keys = [0, 1, 2];

        $types_ = [
            '0' => 'unproductive',
            '1' => 'productive',
            '2' => 'neutral',
        ];

        $types = ['unproductive', 'productive', 'neutral'];

        $apps = [];
        foreach ($type_keys as $t) {
            if (!array_key_exists($t, $data_tmp->toArray())) {
                $apps[$types[$t]] = [];
                continue;
            }
            $apps[$types[$t]] = $data_tmp[(string)$t];
        }

        return response()->json([
            'data' => $apps,
            'standbylist' => $UserForApproval,
            'message' => 'Success',
            'date' => $date,
            'redis' => false,
        ], 200);
    }
    public function test()
    {
        $startDateTime = '2025-03-25 12:00:00';
        $endDateTime = '2025-03-26 12:00:00';
        $userId = 1;

        $runningApps = RunningApps::with('categoryteam')
            ->where('userid', $userId)
            ->where(function ($query) use ($startDateTime, $endDateTime) {
                // Records that start before the end of our time frame
                $query->where(function ($q) use ($endDateTime) {
                    $q->where('date', '<', date('Y-m-d', strtotime($endDateTime)))
                        ->orWhere(function ($q2) use ($endDateTime) {
                            $q2->where('date', date('Y-m-d', strtotime($endDateTime)))
                                ->where('time', '<', date('H:i:s', strtotime($endDateTime)));
                        });
                })
                    // AND records that end after the start of our time frame
                    ->where(function ($q) use ($startDateTime) {
                        $q->where('date', '>', date('Y-m-d', strtotime($startDateTime)))
                            ->orWhere(function ($q2) use ($startDateTime) {
                                $q2->where('date', date('Y-m-d', strtotime($startDateTime)))
                                    ->where('end_time', '>', date('H:i:s', strtotime($startDateTime)));
                            });
                    });
            })
            ->get();

        return response()->json([
            '$runningApps' => $runningApps,
            'message' => 'Success',
            'redis' => false,
        ], 200);
    }
    public function getUserDatawCatM(Request $request)
    {
        $request->validate([
            'userid' => 'required|exists:accounts,id',
        ]);

        $userid = $request->userid;
        $date = Carbon::parse($request->date) ?? Carbon::now();
        $dateString = $date->toDateString();

        $shift = Shifts::where('user_id', $userid)
            ->where('valid_from', '<=', $dateString)
            ->where('valid_to', '>=', $dateString)
            ->orderBy('id', 'desc')
            ->first();

        $shiftSchedule = null;
        $shiftStart = null;
        $shiftEnd = null;
        $isOvernight = false;

        if ($shift) {
            $shiftSchedule = ShiftSchedule::where('shift_id', $shift->id)
                ->where(function ($query) use ($dateString) {
                    $query->where('date_from', $dateString);
                })
                ->first();

            if ($shiftSchedule) {
                $shiftStart = Carbon::parse($shiftSchedule->date_from . ' ' . $shiftSchedule->start_time);
                $shiftEnd = Carbon::parse($shiftSchedule->date_to . ' ' . $shiftSchedule->end_time);

                // Only consider it overnight if the dates are different OR time wraps around midnight
                if ($shiftSchedule->date_from != $shiftSchedule->date_to) {
                    $isOvernight = true;
                } elseif ($shiftEnd->lt($shiftStart) && $shiftStart->diffInHours($shiftEnd) > 12) {
                    // If same date but end time is before start time and difference > 12 hours
                    $shiftEnd->addDay();
                    $isOvernight = true;
                }
            }
        }

        // If no shift schedule found, use midnight to midnight of the requested date
        if (!$shiftSchedule) {
            $shiftStart = Carbon::parse($dateString . ' 00:00:00');
            $shiftEnd = Carbon::parse($dateString . ' 23:59:59');
        }

        // Query for RunningApps within the shift time
        $apps = RunningApps::with('categoryteam')
            ->where('userid', $userid)
            ->where(function ($query) use ($shiftStart, $shiftEnd) {
                $query->where(function ($q) use ($shiftStart, $shiftEnd) {
                    // Records that start before shift ends AND end after shift starts
                    $q->where(function ($q2) use ($shiftEnd) {
                        $q2->where('date', '<', $shiftEnd->format('Y-m-d'))
                            ->orWhere(function ($q3) use ($shiftEnd) {
                                $q3->where('date', $shiftEnd->format('Y-m-d'))
                                    ->where('time', '<', $shiftEnd->format('H:i:s'));
                            });
                    })
                        ->where(function ($q2) use ($shiftStart) {
                            $q2->where('date', '>', $shiftStart->format('Y-m-d'))
                                ->orWhere(function ($q3) use ($shiftStart) {
                                    $q3->where('date', $shiftStart->format('Y-m-d'))
                                        ->where('end_time', '>', $shiftStart->format('H:i:s'));
                                });
                        });
                });
            })
            ->get();

        // Query for RequestApproval within the shift time
        $UserForApproval = RequestApproval::where('userid', $userid)
            ->where(function ($query) use ($shiftStart, $shiftEnd) {
                $query->where(function ($q) use ($shiftStart, $shiftEnd) {
                    // Records that start before shift ends AND end after shift starts
                    $q->where(function ($q2) use ($shiftEnd) {
                        $q2->where('date', '<', $shiftEnd->format('Y-m-d'))
                            ->orWhere(function ($q3) use ($shiftEnd) {
                                $q3->where('date', $shiftEnd->format('Y-m-d'))
                                    ->where('start_time', '<', $shiftEnd->format('H:i:s'));
                            });
                    })
                        ->where(function ($q2) use ($shiftStart) {
                            $q2->where('date', '>', $shiftStart->format('Y-m-d'))
                                ->orWhere(function ($q3) use ($shiftStart) {
                                    $q3->where('date', $shiftStart->format('Y-m-d'))
                                        ->where('end_time', '>', $shiftStart->format('H:i:s'));
                                });
                        });
                });
            })
            ->get();

        $data_tmp = $apps->groupBy('categoryteam.is_productive');
        $type_keys = [0, 1, 2];
        $types = ['unproductive', 'productive', 'neutral'];

        $apps = [];
        foreach ($type_keys as $t) {
            $apps[$types[$t]] = $data_tmp[(string)$t] ?? [];
        }

        return response()->json([
            'shift' => $shift,
            'shift_info' => $shiftSchedule ? [
                'start' => $shiftStart->format('Y-m-d H:i:s'),
                'end' => $shiftEnd->format('Y-m-d H:i:s'),
                'is_overnight' => $isOvernight,
            ] : [
                'start' => $shiftStart->format('Y-m-d H:i:s'),
                'end' => $shiftEnd->format('Y-m-d H:i:s'),
                'is_overnight' => false
            ],
            'message' => 'Success',
            'date' => $dateString,
            'standbylist' => $UserForApproval,
            'data' => $apps,
        ], 200);
    }
}
