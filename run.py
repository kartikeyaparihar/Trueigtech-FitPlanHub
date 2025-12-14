import uvicorn
import sys
import os

if __name__ == "__main__":
    try:
        print("=" * 50)
        print("FitPlanHub Backend Server")
        print("=" * 50)
        print("Starting server on http://localhost:5000")
        print("API Documentation: http://localhost:5000/docs")
        print("Press Ctrl+C to stop the server")
        print("=" * 50)
        print("")
        
        uvicorn.run(
            "app.main:app",
            host="0.0.0.0",
            port=5000,
            reload=True,
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n\nServer stopped by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n\nERROR: Failed to start server: {e}")
        print("\nTroubleshooting:")
        print("1. Make sure port 5000 is not in use by another application")
        print("2. Check if virtual environment is activated")
        print("3. Verify all dependencies are installed: pip install -r requirements.txt")
        sys.exit(1)

