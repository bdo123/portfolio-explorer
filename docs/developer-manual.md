**Portfolio Explorer Developer Manual**

**1. Project Overview**

Portfolio Explorer is a web application that helps beginners learn about investment portfolios and diversification. 
Users can explore investments, view portfolio allocations, calculate suggested investment weights, and save portfolios.

The application uses HTML, CSS, and JavaScript for the frontend. It uses Node.js and Express for the backend. Supabase stores investment and portfolio information. 
The application also uses an external Portfolio Optimizer API to calculate suggested investment weights.

**2. Installation**

Developers must install Node.js and npm before setting up the application. These tools are needed to install the project dependencies and run the server.

Follow these steps to set up the application:

- Download or clone the project from GitHub.

- Open the project folder in Visual Studio Code.

- Open a terminal in the project folder.

- Run npm install to install the required dependencies.

- Create a .env file in the main project folder.

- Add the required Supabase environment variables.

- Make sure the Supabase database and required tables are available.

- Do not upload the .env file to GitHub.

**3. Running the Application**

To start the application, open a terminal in the project folder and run:

node index.js

The server runs on port 3000. Open a browser and visit http://localhost:3000 to access the application.

To stop the server, press Ctrl + C in the terminal.

**4. Application Pages**

Portfolio Explorer has three main pages.

- Home: Displays the available investment options.

- About: Explains the purpose of Portfolio Explorer.

- Explore Portfolio: Allows users to select investments, view portfolio information, calculate suggested investment weights, and save portfolios.

**5. Database**

The application uses Supabase to store investment and portfolio information.

The sample_assets table stores investment names, symbols, types, and descriptions. The saved_portfolios table stores portfolios saved by users.

Developers should review the existing database tables before making changes.

**6. API Documentation**

The backend uses Express to handle requests from the frontend.

| Method | Endpoint     | Description |
| ------ | ------------ | ----------- |
| GET    | `/customers` | Retrieves the available investments from the database. |
| POST   | `/portfolio` | Saves a portfolio to the database. |
| POST   | `/optimize`  | Sends investment information to the Portfolio Optimizer API and returns suggested investment weights. |

The /optimize endpoint requires investment symbols in its request. The backend sends this information to the external API and returns the results.

Developers can review index.js and public/portfolio.js to see how these requests work.

**7. Testing**

The project uses the built-in Node.js test runner.

To run the tests, open a terminal in the project folder and enter:

npm test

The project has five tests. They check whether the three application pages load successfully and whether invalid portfolio requests are rejected.

**8. Known Bugs and Future Improvements**

The application has not been deployed online yet. It currently runs on a local server.

Future developers can improve the application by adding more investment options, improving the mobile layout, and adding more tests. They can also improve error messages when database or API requests fail.

Another possible improvement is deploying the application using a hosting service such as Vercel.

**9. JavaScript Libraries**

The application uses Chart.js to display portfolio information through charts. It also uses Swiper.js to create the image carousel on the About page.
