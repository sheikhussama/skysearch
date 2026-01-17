import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FlightProvider } from './context/FlightContext';
import Layout from './components/common/Layout';
import Home from './pages/Home';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <FlightProvider>
      <Toaster position="top-right" reverseOrder={false} />
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            {/* <Route path="/results" element={<Results />} /> */}
          </Routes>
        </Layout>
      </Router>
    </FlightProvider>
  );
}

export default App;
