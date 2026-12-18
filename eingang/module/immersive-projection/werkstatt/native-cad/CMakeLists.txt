cmake_minimum_required(VERSION 3.20)
project(friday_occt_smoke VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(OpenCASCADE REQUIRED)

add_executable(friday_occt_smoke src/main.cpp)
target_include_directories(friday_occt_smoke PRIVATE ${OpenCASCADE_INCLUDE_DIR})
target_link_libraries(friday_occt_smoke PRIVATE ${OpenCASCADE_LIBRARIES})

if(APPLE)
  target_compile_options(friday_occt_smoke PRIVATE -Wall -Wextra -Wpedantic)
endif()
