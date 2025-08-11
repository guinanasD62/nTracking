import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import moment from "moment";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import axiosClient from "@/lib/axios-client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui/alert-dialog";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { getWorkDuration } from "@/Report";
import { DatePicker } from "../extra/transaction-approval/date-picker";
import { TimeRangePicker } from "../extra/transaction-approval/time-range-picker";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/select";
import { Checkbox } from "@ui/checkbox";
import { useStateContext } from "@/context/ContextProvider";
import { ScrollArea } from "../ui/scroll-area";

const capitalizeFirstLetter = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

const FormSchema = z.object({
  date: z
    .enum(["today", "yesterday", "custom"], {
      required_error: "You need to select an export period.",
    })
    .default("today"),
  employees: z
    .array(z.number())
    .refine((value) => value.some((employee) => employee), {
      message: "You have to select at least one employee.",
    }),
  notes: z.string().optional(),
});

const defaultValues = { employees: [], notes: "" };

const getCurrentTimeRange = () => ({
  from: moment().format("hh:00 A"),
  to: moment().add(1, "hour").format("hh:00 A"),
});

export const AlertDialogTemplate = ({
  open,
  setDialogOpen,
  module = "on meeting",
  handleClickHist,
}) => {
  const [employees, setEmployees] = useState([]);
  const { currentTeam } = useStateContext();
  const form = useForm({ resolver: zodResolver(FormSchema), defaultValues });
  const [dateRange, setDateRange] = useState({
    from: moment().toDate(),
  });
  const [timeRange, setTimeRange] = useState(getCurrentTimeRange());
  const [disabledDate, setDisabledDate] = useState(false);
  const [period, setPeriod] = useState("today");
  const [value, setValue] = useState("10:00");

  const handlePeriordChange = (period) => {
    setPeriod(period);
    setDisabledDate(period !== "custom");
  };
  //*
  const onSubmit = (data) => {
    setDialogOpen(false);
    let from = moment(dateRange.from).format("YYYY-MM-DD");
    let to = moment(dateRange.to).format("YYYY-MM-DD");
    let start = moment(timeRange.from, "hh:mm A").format("HH:mm:ss");
    let end = moment(timeRange.to, "hh:mm A").format("HH:mm:ss");
    let moduleName = capitalizeFirstLetter(module);
    const promise = () =>
      new Promise((resolve, reject) => {
        const requestData = data.employees.map((employeeId) => ({
          userid: employeeId,
          date: from,
          start_time: start,
          end_time: end,
          description: module === "on meeting" ? "OM" : "NF",
          duration: moment
            .duration(
              moment(timeRange.to, "hh:mm A").diff(
                moment(timeRange.from, "hh:mm A")
              )
            )
            .asSeconds(),
          notes: data.notes || "",
        }));
        axiosClient
          .post(`/insertRequestEmployees`, { requests: requestData })
          .then((resp) => resolve(resp))
          //  .then((resp) => {
          //   console.log("API Response: ===>", resp.data); // Log API response
          //   resolve(resp);
          // })
          .catch((err) => reject(err));
      });
    //*
    if (module === "on meeting") {
      toast.promise(promise, {
        loading: `Generating ${module} tasks...`,
        success: (resp) => `Tasks generated.`,
        error: (err) => {
          console.log(err);
          return "Processing...";
        },
        action: {
          label: "Show",
          onClick: () => {
            handleClickHist();
            console.log("should redirect to transaction approval page");
          },
        },
      });

      //setTimeout(() => handleClickHist(), 1500);
      handleClickHist();
      return;
    }

    toast.promise(promise, {
      loading: `Generating ${module} tasks...`,
      success: ({ data }) => {
        return `Successfully generated`;
      },
      error: (err) => console.log(err),
      action: {
        label: "Close",
        onClick: () => console.log("Event has been created"),
      },
    });
  };

  useEffect(() => {
    handlePeriordChange(period);
    axiosClient
      .get(`/employees/team/${currentTeam}`)
      .then(({ data }) => {
        let items = data.data;
        setEmployees(items);
        form.setValue(
          "employees",
          items.map(({ id }) => id)
        );
      })
      .catch((err) => console.log(err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTeam]);

  return (
    <AlertDialog
      open={open}
      onOpenChange={setDialogOpen}
      className="max-h-[700px] overflow-auto"
    >
      <Form {...form}>
        <form
          className="w-2/3 space-y-6"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <AlertDialogTrigger asChild></AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {capitalizeFirstLetter(module) + " Tasks" ||
                  "Are you absolutely sure?"}
              </AlertDialogTitle>
            </AlertDialogHeader>

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base font-semibold">
                      Transaction period
                    </FormLabel>
                  </div>
                  <FormItem className="flex items-center space-x-3 space-y-0 w-[300px]">
                    <FormControl>
                      <Select
                        defaultValue={period}
                        onValueChange={(value) => handlePeriordChange(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select" disabled />
                        </SelectTrigger>
                        <SelectContent className="cursor-pointer">
                          <SelectItem value="today">Today</SelectItem>
                          <SelectItem value="yesterday">Yesterday</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <DatePicker
                        disabled={disabledDate}
                        newDate={dateRange}
                        setDateRange={setDateRange}
                        period={period}
                      />
                    </FormControl>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <TimeRangePicker
                        value={getCurrentTimeRange()}
                        onChange={(range) => setTimeRange(range)}
                      />
                    </FormControl>
                  </FormItem>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <input
                      type="text"
                      placeholder="Add notes"
                      className="w-full p-2 border rounded-md"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <ScrollArea className="max-h-[300px]">
              <FormField
                control={form.control}
                name="employees"
                render={({ field }) => (
                  <FormItem className="mt-2">
                    <div className="mb-2 ">
                      <FormLabel className="text-base font-semibold">
                        Employees
                      </FormLabel>
                    </div>
                    <div className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value.length === employees.length}
                          onCheckedChange={(checked) => {
                            form.setValue(
                              "employees",
                              checked ? employees.map(({ id }) => id) : []
                            );
                          }}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        {field.value.length === employees.length
                          ? "Unselect All"
                          : "Select All"}
                      </FormLabel>
                    </div>
                    {employees.map((employee) => (
                      <FormField
                        key={employee.id}
                        control={form.control}
                        name="employees"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={employee.id}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(employee.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([
                                          ...field.value,
                                          employee.id,
                                        ])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== employee.id
                                          )
                                        );
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {employee.last_name} {employee.first_name}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </ScrollArea>
            <AlertDialogFooter
              style={{
                diplay: "flex",
                justifyContent: "flex-end",
                marginTop: "10px",
              }}
            >
              <AlertDialogCancel onClick={() => setDialogOpen(false)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={form.handleSubmit(onSubmit)}>
                Generate
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </form>
      </Form>
    </AlertDialog>
  );
};
