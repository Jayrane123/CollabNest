import axios from 'axios';
import { getJwt } from './tokenService';

const API_BASE = '/api/attendance';

export const markAttendance = async (attendanceDto) => {
    const token = getJwt();
    const response = await axios.post(`${API_BASE}/mark`, attendanceDto, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

export const getAttendanceByEvent = async (eventId) => {
    const token = getJwt();
    const response = await axios.get(`${API_BASE}/event/${eventId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

export const getAttendanceByStudent = async (studentId) => {
    const token = getJwt();
    const response = await axios.get(`${API_BASE}/student/${studentId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

export const getAttendanceByAlumni = async (alumniId) => {
    const token = getJwt();
    const response = await axios.get(`${API_BASE}/alumni/${alumniId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

