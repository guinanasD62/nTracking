import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  createTheme,
  ThemeProvider,
  Typography,
  Box,
  Pagination,
} from "@mui/material";
import LoadingOverlay from "react-loading-overlay-ts";
import axiosClient from "@/lib/axios-client";
import moment from "moment";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";

// Custom theme with specified color
const theme = createTheme({
  palette: {
    primary: {
      main: "#e11d48",
    },
  },
});

const AnalyticsTable = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();

  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(8);

  const fetchData = async () => {
    if (!currentTeam || !date) {
      console.error("Current team or date is not set!");
      return;
    }

    setIsLoading(true);

    try {
      const formattedDate = moment(date).format("YYYY-MM-DD");
      console.log(`Fetching data with date: ${formattedDate}, teamId: ${currentTeam}`);

      const response = await axiosClient.get(
        `/analytics-hourly-apps-team/${formattedDate}/${currentTeam}`
      );
      const apiData = response.data?.data || [];

      // Filter out rows with completely missing data
      const filteredData = apiData.filter(row =>
        row.appid1 || row.appid2 || row.appid3
      );

      // Sort the data by 'numhour' in ascending order (lowest first)
      const sortedData = filteredData.sort((a, b) => a.numhour - b.numhour);

      setData(sortedData);
    } catch (error) {
      console.error("Error fetching analytics data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentTeam, date]);

  // Function to format numhour to HH:mm format
  const formatNumHour = (numhour) => {
    return `${numhour}:00`;
  };

  // Convert seconds to minutes
  const convertSecondsToMinutes = (seconds) => {
    if (seconds !== undefined && seconds !== null) {
      return (seconds / 60).toFixed(2);
    }
    return "N/A";
  };

  // Generate an array of all hours from 00:00 to 23:00
  const allHours = Array.from({ length: 24 }, (_, index) => index);

  // Calculate the data to display for the current page
  const indexOfLastRow = page * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = allHours.slice(indexOfFirstRow, indexOfLastRow);

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          width: "100%",
          padding: "16px",
        }}
      >
        <Typography
          variant="h6"
          align="center"
          gutterBottom
          sx={{
            color: "#e11d48",
            marginBottom: "20px",
            fontSize: "24px",
            fontWeight: "bold",
          }}
        >
          Top 3 Apps Mostly Used Everyday
        </Typography>
        <TableContainer
          component={Paper}
          sx={{
            width: "100%",
            maxHeight: "400px", 
            overflowY: "auto", 
          }}
        >
          <LoadingOverlay active={isLoading} spinner text="Loading data...">
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  {["Hour", "Top 1", "Minutes", "Top 2", "Minutes", "Top 3", "Minutes"].map((header) => (
                    <TableCell
                      key={header}
                      sx={{
                        color: "white",
                        fontWeight: "bold",
                        position: "sticky",
                        top: 0,
                        zIndex: 2,
                        backgroundColor: "#e11d48",
                        padding: "12px 16px", 
                        textAlign: "center", 
                      }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {allHours.map((hour) => {
                  const row = data.find((d) => d.numhour === hour) || {};
                  return (
                    <TableRow key={hour}>
                      <TableCell sx={{ padding: "12px 16px", textAlign: "center" }}>
                        {formatNumHour(hour)}
                      </TableCell>
                      <TableCell sx={{ padding: "12px 16px", textAlign: "center" }}>
                        {row.category1?.header_name || "--:--"}
                      </TableCell>
                      <TableCell sx={{ padding: "12px 16px", textAlign: "center" }}>
                        {row.hrs1 !== undefined
                          ? convertSecondsToMinutes(row.hrs1)
                          : "--:--"}
                      </TableCell>
                      <TableCell sx={{ padding: "12px 16px", textAlign: "center" }}>
                        {row.category2?.header_name || "--:--"}
                      </TableCell>
                      <TableCell sx={{ padding: "12px 16px", textAlign: "center" }}>
                        {row.hrs2 !== undefined
                          ? convertSecondsToMinutes(row.hrs2)
                          : "--:--"}
                      </TableCell>
                      <TableCell sx={{ padding: "12px 16px", textAlign: "center" }}>
                        {row.category3?.header_name || "--:--"}
                      </TableCell>
                      <TableCell sx={{ padding: "12px 16px", textAlign: "center" }}>
                        {row.hrs3 !== undefined
                          ? convertSecondsToMinutes(row.hrs3)
                          : "--:--"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </LoadingOverlay>
        </TableContainer>
      </Box>
    </ThemeProvider>
  );
};


export default AnalyticsTable;
