import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@ui/avatar";

import { useStateContext } from "@/context/ContextProvider";
import axiosClient from "@/lib/axios-client";
import { KeyRoundIcon } from "lucide-react";

import { ChangePasswordDiaglog } from "./change-password-dialog";
import { useEffect, useState } from "react";
import { Badge } from "../ui/badge";
import { Label } from "../ui/label";
import { toast } from "sonner";
import { Navigate, useNavigate, useNavigation } from "react-router-dom";
import { MdDownloadForOffline } from "react-icons/md";
import { PiUserCirclePlusFill } from "react-icons/pi";
import { CreateUserModal } from "../extra/add-user/add_user";

const Logout = () => {
  const { setUser, setCurrentTeam, setTeams, setToken, user } =
    useStateContext();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loggingout, setloggingout] = useState(false);
  const [createUserOpen, setCreateUserOpen] = useState(false);

  const navigate = useNavigate();
  const onLogout = (ev) => {
    console.log("userdata: ", user);

    ev.preventDefault();
    if (!loggingout) {
      setloggingout(true);

      const promise = () => {
        return new Promise((resolve, reject) => {
          axiosClient
            .post("/logout")
            .then(() => {
              <Navigate path="/userlogin" />;
              navigate("/userlogin");
              resolve("Logout Successfully");
              setUser({});
              setToken(null);
              setCurrentTeam(null);
              setTeams([]);
              localStorage.removeItem("currentTeam");
              localStorage.removeItem("SESSION_EMAIL");
              localStorage.removeItem("token");
              localStorage.removeItem("USERID");
              localStorage.removeItem("USERN");
              localStorage.removeItem("USERIMG");
              localStorage.removeItem("TENANT_ID");
              navigate("/userlogin");
              <Navigate path="/userlogin" />;
            })
            .catch((err) => {
              reject(err);
              setloggingout(false);
            });
        });
      };

      toast.promise(promise, {
        loading: "Logging out...",
        success: (resp) => {
          navigate("/userlogin");
          <Navigate path="/userlogin" />;
          return `Logout Successfully`;
        },
        error: (err) => console.log(err),
        action: {
          label: "Close",
          onClick: () => console.log("Event has been created"),
        },
      });
      setloggingout(false);
    }
  };
  const [usern, setusern] = useState(localStorage.getItem("USERN"));
  const [userimg, setuserimg] = useState(localStorage.getItem("USERIMG"));
  useEffect(() => {
    if (!user) {
      // Refresh the page if user is undefined or falsy
      window.location.reload();
    } else {
    }
  }, [user]);

  const handleDownloadInstaller = () => {
    window.open(
      "http://10.0.0.198/storage/installer/nTrac_Installer_x64.msi",
      "_blank"
    );
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="flex items-center justify-center border border-gray-300 shadow-lg py-0 pr-3 rounded-full">
            {localStorage.getItem("USERTYPE") === "ADMIN" ||
            localStorage.getItem("USERTYPE") === "SUPERADMIN" ||
            localStorage.getItem("USERTYPE") === "BU" ||
            localStorage.getItem("USERTYPE") === "C-LEVEL" ? (
              <>
                {" "}
                <Avatar className="h-9 w-9 ml-2 my-1 border-black-500 border cursor-pointer font-bold">
                  <AvatarImage src="/avatars/01.png" alt="Admin" />
                  <AvatarFallback>
                    <>
                      {" "}
                      {localStorage.getItem("USERTYPE") === "ADMIN" ||
                      localStorage.getItem("USERTYPE") === "SUPERADMIN" ||
                      localStorage.getItem("USERTYPE") === "BU" ||
                      localStorage.getItem("USERTYPE") === "C-LEVEL"
                        ? user
                          ? user?.name?.slice(0, 1)
                          : "?"
                        : `${localStorage.getItem("USERN")}`.slice(0, 1)}
                    </>
                  </AvatarFallback>
                </Avatar>
              </>
            ) : (
              <>
                {localStorage.getItem("USERIMG") ? (
                  <>
                    <img
                      src={`data:image/png;base64,${localStorage.getItem(
                        "USERIMG"
                      )}`}
                      alt="Base64 Image"
                      className="h-9 w-9 rounded-full ml-2 my-1"
                    />
                  </>
                ) : (
                  <>
                    <Avatar className="h-9 w-9 ml-2 my-1 border-black-500 border cursor-pointer font-bold">
                      <AvatarImage src="/avatars/01.png" alt="Admin" />
                      <AvatarFallback>
                        <>{`${localStorage.getItem("USERN")}`.slice(0, 1)}</>
                      </AvatarFallback>
                    </Avatar>
                  </>
                )}
              </>
            )}

            <Label className="font-bold cursor-pointer px-2">
              {" "}
              {localStorage.getItem("USERTYPE") === "ADMIN" ||
              localStorage.getItem("USERTYPE") === "SUPERADMIN" ||
              localStorage.getItem("USERTYPE") === "BU" ||
              localStorage.getItem("USERTYPE") === "C-LEVEL"
                ? user.name
                  ? user?.name
                  : "Loading..."
                : localStorage.getItem("USERN")}
            </Label>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56 mx-8">
          <DropdownMenuItem disabled className="cursor-pointer">
            Profile
            <DropdownMenuShortcut>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="16"
                width="14"
                viewBox="0 0 448 512"
              >
                <path d="M304 128a80 80 0 1 0 -160 0 80 80 0 1 0 160 0zM96 128a128 128 0 1 1 256 0A128 128 0 1 1 96 128zM49.3 464H398.7c-8.9-63.3-63.3-112-129-112H178.3c-65.7 0-120.1 48.7-129 112zM0 482.3C0 383.8 79.8 304 178.3 304h91.4C368.2 304 448 383.8 448 482.3c0 16.4-13.3 29.7-29.7 29.7H29.7C13.3 512 0 498.7 0 482.3z" />
              </svg>
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuLabel className="flex items-center justify-center flex-col">
            <div>
              {localStorage.getItem("USERTYPE") === "ADMIN" ? (
                <>
                  {!user.user_image ? (
                    <>
                      <Avatar className="h-10 w-10 border-black-500 border cursor-pointer font-bold">
                        <AvatarImage src="/avatars/01.png" alt="Admin" />
                        <AvatarFallback>
                          <> {user ? user?.name?.slice(0, 1) : "?"}</>
                        </AvatarFallback>
                      </Avatar>
                    </>
                  ) : (
                    <>
                      <img
                        src={`data:image/png;base64,${localStorage.getItem(
                          "USERIMG"
                        )}`}
                        alt="Base64 Image"
                        className="h-14 w-14 rounded-full"
                      />
                    </>
                  )}
                </>
              ) : (
                <>
                  {!localStorage.getItem("USERIMG") ? (
                    <>
                      <Avatar className="h-10 w-10 border-black-500 border cursor-pointer font-bold">
                        <AvatarImage src="/avatars/01.png" alt="Admin" />
                        <AvatarFallback>
                          <> {localStorage.getItem("USERN")?.slice(0, 1)}</>
                        </AvatarFallback>
                      </Avatar>
                    </>
                  ) : (
                    <>
                      <img
                        src={`data:image/png;base64,${localStorage.getItem(
                          "USERIMG"
                        )}`}
                        alt="Base64 Image"
                        className="h-14 w-14 rounded-full"
                      />
                    </>
                  )}
                </>
              )}
            </div>
            <div className="mt-2">
              {localStorage.getItem("USERTYPE") === "ADMIN"
                ? user
                  ? user?.name
                  : "Unknown"
                : localStorage.getItem("USERN")}
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => setDialogOpen(true)}
              className="cursor-pointer"
            >
              Change Password
              <div
                className="flex align-right items-center ml-2"
                style={{ marginLeft: "25px" }}
              >
                <Badge className={"px-1 text-xs font-thin"}>New</Badge>
              </div>
              <DropdownMenuShortcut>
                <KeyRoundIcon className="w-4 h-4" />
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem disabled className="cursor-pointer">
              Team
              <DropdownMenuShortcut>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="16"
                  width="18"
                  viewBox="0 0 576 512"
                >
                  <path d="M208 80c0-26.5 21.5-48 48-48h64c26.5 0 48 21.5 48 48v64c0 26.5-21.5 48-48 48h-8v40H464c30.9 0 56 25.1 56 56v32h8c26.5 0 48 21.5 48 48v64c0 26.5-21.5 48-48 48H464c-26.5 0-48-21.5-48-48V368c0-26.5 21.5-48 48-48h8V288c0-4.4-3.6-8-8-8H312v40h8c26.5 0 48 21.5 48 48v64c0 26.5-21.5 48-48 48H256c-26.5 0-48-21.5-48-48V368c0-26.5 21.5-48 48-48h8V280H112c-4.4 0-8 3.6-8 8v32h8c26.5 0 48 21.5 48 48v64c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V368c0-26.5 21.5-48 48-48h8V288c0-30.9 25.1-56 56-56H264V192h-8c-26.5 0-48-21.5-48-48V80z" />
                </svg>
              </DropdownMenuShortcut>
            </DropdownMenuItem>
            {/* <DropdownMenuSub>
              <DropdownMenuSubTrigger>Create User</DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>Email</DropdownMenuItem>
                  <DropdownMenuItem>Message</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>More...</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub> */}
          </DropdownMenuGroup>
          <DropdownMenuItem className="cursor-pointer">
            <button onClick={() => setCreateUserOpen(true)}>Create User</button>
            {/* <button onClick={() => setCreateUserOpen(true)} className="flex items-center w-full">
            Create User
          </button> */}
            <DropdownMenuShortcut>
              <PiUserCirclePlusFill className="w-6 h-6 hover:text-[#e11d48]" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {localStorage.getItem("USERTYPE") === "ADMIN" && (
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={handleDownloadInstaller}
            >
              Download Installer
              <DropdownMenuShortcut>
                <MdDownloadForOffline className="w-6 h-6 hover:text-[#e11d48]" />
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer" onClick={onLogout}>
            Log out
            <DropdownMenuShortcut>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="16"
                width="16"
                viewBox="0 0 512 512"
              >
                <path d="M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-128-128c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 192 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l210.7 0-73.4 73.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l128-128zM160 96c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 32C43 32 0 75 0 128L0 384c0 53 43 96 96 96l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l64 0z" />
              </svg>
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateUserModal open={createUserOpen} onOpenChange={setCreateUserOpen} />
      <ChangePasswordDiaglog open={dialogOpen} setDialogOpen={setDialogOpen}>
        {/* <FilterCard /> */}
      </ChangePasswordDiaglog>
    </>
  );
};

export default Logout;
