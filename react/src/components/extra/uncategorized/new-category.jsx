import React, { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@ui/button";
import { Input } from "@ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import axiosClient from "@/lib/axios-client";

const formSchema = z.object({
  productivityType: z.enum(["1", "0"], {
    required_error: "You need to select the productivity type.",
  }),
  priorityLevel: z.enum(["1", "2", "3"], {
    required_error: "You need to select the priority level.",
  }),
  term: z.string().min(3, { message: "You need to enter a search term." }), // {required_error: }

  description: z.string().min(3, {
    message: "Description must be at least 3 characters",
  }),
  headerName: z.string().min(3, {
    message: "Header name must be at least 3 characters",
  }),
  applyChanges: z.boolean(),
  // Add the team_id as required, assuming it must be > 0
  team_id: z.coerce.number().min(1, "team_id is required"),
});

export const NewCategory = ({ className, trigger, termValue, currentTeam }) => {
  const [open, setOpen] = useState(false);
  const handleClose = () => setOpen(false);

  let headerName = termValue || "";
  headerName = headerName.charAt(0).toUpperCase() + headerName.slice(1);
  if (headerName.endsWith(":")) {
    headerName = headerName.slice(0, -1);
  }

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productivityType: "1",
      priorityLevel: "3",
      term: termValue ?? "",
      description: termValue ?? "",
      headerName: headerName,
      applyChanges: false,
      team_id: currentTeam,
    },
  });

  // Modify onSubmit to post to /categoriesTeam route
  async function onSubmit(values) {
    const renamed = renameKeys(values, {
      productivityType: "is_productive",
      priorityLevel: "priority_id",
      term: "name",
      description: "description",
      headerName: "header_name",
      applyChanges: "apply_changes",
    });

    const promise = () =>
      new Promise((resolve, reject) => {
        setOpen(false);
        axiosClient.post("/categoriesTeam", renamed).then(
          (resp) => resolve(resp),
          (err) => reject(err)
        );
      });

    toast.promise(promise, {
      loading: "Applying changes...",
      success: (resp) => {
        return `${JSON.stringify(resp.data.message)}`;
      },
      error: (err) => {
        return `Error: ${err}`;
      },
      action: {
        label: "Close",
        onClick: () => console.log("Event has been created"),
      },
    });
  }

  const onErrors = (errors) => {
    console.log(errors, "error");
  };

  // Helper rename function
  function renameKeys(obj, newKeys) {
    const keyValues = Object.keys(obj).map((key) => {
      const newKey = newKeys[key] || key;
      return { [newKey]: obj[key] };
    });
    return Object.assign({}, ...keyValues);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={() => setOpen(true)}
      className="sm:max-w-[425px]"
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="grid gap-6">
        <DialogHeader>
          <DialogDescription>Category</DialogDescription>
          <DialogTitle>
            <span>{form.getValues("headerName") || "Header Name"}</span>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit, onErrors)}
            className="grid gap-6"
          >
            <div className="grid gap-4">
              <FormField
                control={form.control}
                name="headerName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <input type="hidden" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Productivity & Apply switch */}
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <FormField
                    control={form.control}
                    name="productivityType"
                    render={({ field: { onChange, value, ...field } }) => (
                      <FormItem>
                        <FormLabel>Productivity Type</FormLabel>
                        <FormControl>
                          <Select
                            {...field}
                            onValueChange={onChange}
                            value={value}
                            className={
                              value === "1"
                                ? "border-green-500 focus:ring-green-500"
                                : value === "0"
                                ? "border-red-500 focus:ring-red-500"
                                : "border-gray-300 focus:ring-gray-300"
                            }
                          >
                            <SelectTrigger>
                              <SelectValue
                                placeholder="Select"
                                className={
                                  value === "1"
                                    ? "text-green-500"
                                    : value === "0"
                                    ? "text-red-500"
                                    : "text-gray-500"
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1" className="text-green-500">
                                Productive
                              </SelectItem>
                              <SelectItem value="0" className="text-red-500">
                                Unproductive
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-center items-center pt-3">
                  <FormField
                    control={form.control}
                    name="applyChanges"
                    render={({ field: { onChange, value, ...field } }) => (
                      <FormItem>
                        <FormLabel className="flex flex-col space-y-1">
                          Apply Changes
                        </FormLabel>
                        <FormControl>
                          <>
                            <div className="pt-2">
                              <Switch
                                onCheckedChange={onChange}
                                {...field}
                                checked={value === true} // Ensure the value reflects the switch state
                              />
                            </div>
                            {value ? (
                              <DialogDescription>
                                Changes will apply to the current week and the
                                previous week.
                              </DialogDescription>
                            ) : (
                              <DialogDescription>
                                Changes will apply starting today and to all
                                future transactions.
                              </DialogDescription>
                            )}
                          </>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <input
              type="hidden"
              {...form.register("priorityLevel")}
              value="3"
            />
            <input
              type="hidden"
              {...form.register("term")}
              value={termValue ?? ""}
            />
            <input
              type="hidden"
              {...form.register("description")}
              value={termValue ?? ""}
            />

            <input
              type="hidden"
              {...form.register("team_id")}
              value={currentTeam}
            />

            <DialogFooter className="justify-between space-x-2">
              <Button onClick={handleClose} type="button" variant="outline">
                Cancel
              </Button>
              <Button type="submit">Submit</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
