import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  showtimeId: null,
  selectedSeats: [], // [{ seatCode: 'D5', type: 'vip', price: 140000 }]
  seatError: '',
};

const seatSlice = createSlice({
  name: 'seat',
  initialState,
  reducers: {
    initShowtimeSelection: (state, action) => {
      state.showtimeId = action.payload;
      state.selectedSeats = [];
      state.seatError = '';
    },
    toggleSeat: (state, action) => {
      const seatObj = action.payload;
      const exists = state.selectedSeats.some((s) => s.seatCode === seatObj.seatCode);

      if (exists) {
        state.selectedSeats = state.selectedSeats.filter((s) => s.seatCode !== seatObj.seatCode);
        state.seatError = '';
      } else {
        if (state.selectedSeats.length >= 8) {
          state.seatError = 'Bạn chỉ được chọn tối đa 8 ghế cho mỗi lần đặt vé.';
          return;
        }
        state.selectedSeats = [...state.selectedSeats, seatObj];
        state.seatError = '';
      }
    },
    clearSelectedSeats: (state) => {
      state.selectedSeats = [];
      state.seatError = '';
    },
  },
});

export const { initShowtimeSelection, toggleSeat, clearSelectedSeats } = seatSlice.actions;
export default seatSlice.reducer;
