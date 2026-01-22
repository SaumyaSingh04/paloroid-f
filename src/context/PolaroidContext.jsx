import React, { createContext, useContext, useReducer } from 'react';

const PolaroidContext = createContext();

const initialState = {
  currentPolaroid: null,
  savedPolaroids: [],
  selectedFrame: 'classic',
  isCapturing: false,
  isEditing: false,
  isLoading: false,
  error: null
};

function polaroidReducer(state, action) {
  switch (action.type) {
    case 'SET_CURRENT_POLAROID':
      return { ...state, currentPolaroid: action.payload };
    case 'SET_SAVED_POLAROIDS':
      return { ...state, savedPolaroids: action.payload };
    case 'ADD_POLAROID':
      return { ...state, savedPolaroids: [...state.savedPolaroids, action.payload] };
    case 'UPDATE_POLAROID':
      return {
        ...state,
        savedPolaroids: state.savedPolaroids.map(p => 
          p._id === action.payload._id ? action.payload : p
        )
      };
    case 'DELETE_POLAROID':
      return {
        ...state,
        savedPolaroids: state.savedPolaroids.filter(p => p._id !== action.payload)
      };
    case 'SET_SELECTED_FRAME':
      return { ...state, selectedFrame: action.payload };
    case 'SET_CAPTURING':
      return { ...state, isCapturing: action.payload };
    case 'SET_EDITING':
      return { ...state, isEditing: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function PolaroidProvider({ children }) {
  const [state, dispatch] = useReducer(polaroidReducer, initialState);

  return (
    <PolaroidContext.Provider value={{ state, dispatch }}>
      {children}
    </PolaroidContext.Provider>
  );
}

export function usePolaroid() {
  const context = useContext(PolaroidContext);
  if (!context) {
    throw new Error('usePolaroid must be used within a PolaroidProvider');
  }
  return context;
}